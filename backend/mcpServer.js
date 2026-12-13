import axios from 'axios';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

const api = axios.create({
  baseURL: `http://127.0.0.1:${process.env.PORT || 5000}/api`,
  timeout: 15000
});

function backendError(error) {
  if (error.response?.data?.message) return error.response.data.message;
  return error instanceof Error ? error.message : 'Unknown backend error';
}

function result(message, data) {
  return {
    content: [{ type: 'text', text: `${message}\n${JSON.stringify(data, null, 2)}` }],
    structuredContent: data
  };
}

function createMcpServer() {
  const server = new McpServer({ name: 'SmartFollow MCP', version: '1.0.0' });

  server.registerTool('add_customer', {
    title: 'Add customer',
    description: 'Create a real customer record in SmartFollow.',
    inputSchema: z.object({
      name: z.string().min(1),
      email: z.string().email(),
      phone: z.string().optional(),
      company: z.string().optional(),
      interest: z.string().optional(),
      status: z.enum(['New', 'Contacted', 'Converted', 'Lost']).optional(),
      nextFollowUp: z.string().optional(),
      notes: z.string().optional()
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  }, async (input) => {
    try { const { data } = await api.post('/customers', input); return result('Customer added successfully.', data); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not add customer: ${backendError(error)}` }] }; }
  });

  server.registerTool('list_customers', {
    title: 'List customers',
    description: 'Retrieve matching SmartFollow customers.',
    inputSchema: z.object({
      search: z.string().optional(),
      status: z.enum(['New', 'Contacted', 'Converted', 'Lost']).optional()
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ search, status }) => {
    try { const { data } = await api.get('/customers', { params: { search, status, limit: 500 } }); return result(`Retrieved ${data.customers.length} customer(s).`, data); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not list customers: ${backendError(error)}` }] }; }
  });

  server.registerTool('get_customer', {
    title: 'Get customer',
    description: 'Retrieve a customer by MongoDB ObjectId.',
    inputSchema: z.object({ customerId: z.string().min(1) }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId }) => {
    try { const { data } = await api.get(`/customers/${customerId}`); return result('Customer retrieved successfully.', data); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not retrieve customer: ${backendError(error)}` }] }; }
  });

  server.registerTool('update_customer', {
    title: 'Update customer',
    description: 'Update only the supplied fields on an existing customer.',
    inputSchema: z.object({
      customerId: z.string().min(1),
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      company: z.string().optional(),
      interest: z.string().optional(),
      status: z.enum(['New', 'Contacted', 'Converted', 'Lost']).optional(),
      nextFollowUp: z.string().nullable().optional(),
      notes: z.string().optional()
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId, ...updates }) => {
    try {
      const provided = Object.fromEntries(Object.entries(updates).filter(([, value]) => value !== undefined));
      const { data } = await api.put(`/customers/${customerId}`, provided);
      return result('Customer updated successfully.', data);
    } catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not update customer: ${backendError(error)}` }] }; }
  });

  server.registerTool('delete_customer', {
    title: 'Delete customer',
    description: 'Permanently delete a customer. Claude must confirm destructive intent with the user.',
    inputSchema: z.object({ customerId: z.string().min(1) }),
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId }) => {
    try { const { data } = await api.delete(`/customers/${customerId}`); return result('Customer deleted successfully.', data); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not delete customer: ${backendError(error)}` }] }; }
  });

  server.registerTool('get_dashboard_stats', {
    title: 'Get dashboard statistics',
    description: 'Retrieve live SmartFollow dashboard statistics.',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async () => {
    try { const { data } = await api.get('/customers/stats'); return result('Dashboard statistics retrieved successfully.', data); }
    catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not retrieve statistics: ${backendError(error)}` }] }; }
  });

  server.registerTool('schedule_follow_up', {
    title: 'Schedule follow-up',
    description: 'Set or update a customer follow-up date.',
    inputSchema: z.object({
      customerId: z.string().min(1),
      followUpDate: z.string().min(1),
      notes: z.string().optional()
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId, followUpDate, notes }) => {
    try {
      const updates = { nextFollowUp: followUpDate, ...(notes !== undefined ? { notes } : {}) };
      const { data } = await api.put(`/customers/${customerId}`, updates);
      return result('Follow-up scheduled successfully.', data);
    } catch (error) { return { isError: true, content: [{ type: 'text', text: `Could not schedule follow-up: ${backendError(error)}` }] }; }
  });

  return server;
}

export async function handleMcpRequest(req, res) {
  const server = createMcpServer();
  try {
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    res.on('close', () => {
      void transport.close();
      void server.close();
    });
  } catch (error) {
    if (!res.headersSent) res.status(500).json({ error: 'MCP server request failed' });
  }
}
