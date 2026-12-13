import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import axios, { AxiosError } from 'axios';

const backendUrl = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '');
const api = axios.create({ baseURL: `${backendUrl}/api`, timeout: 15000 });

function backendError(error: unknown) {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message;
  }
  return error instanceof Error ? error.message : 'Unknown backend error';
}

function textResult(message: string, data: unknown) {
  return {
    content: [{ type: 'text' as const, text: `${message}\n${JSON.stringify(data, null, 2)}` }],
    structuredContent: data as Record<string, unknown>
  };
}

export function registerCustomerTools(server: McpServer) {
  server.registerTool('add_customer', {
    title: 'Add customer',
    description: 'Create a real customer record in SmartFollow. The backend saves it in MongoDB.',
    inputSchema: z.object({
      name: z.string().min(1).describe('Customer full name'),
      email: z.string().email().describe('Customer email address'),
      phone: z.string().optional(),
      company: z.string().optional(),
      interest: z.string().optional(),
      status: z.enum(['New', 'Contacted', 'Converted', 'Lost']).optional(),
      nextFollowUp: z.string().optional().describe('ISO date or date/time for the next follow-up'),
      notes: z.string().optional()
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  }, async (input) => {
    try {
      const { data } = await api.post('/customers', input);
      return textResult('Customer added successfully.', data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not add customer: ${backendError(error)}` }] };
    }
  });

  server.registerTool('list_customers', {
    title: 'List customers',
    description: 'Retrieve matching customers from SmartFollow, optionally filtered by a search term or status.',
    inputSchema: z.object({
      search: z.string().optional(),
      status: z.enum(['New', 'Contacted', 'Converted', 'Lost']).optional()
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ search, status }) => {
    try {
      const { data } = await api.get('/customers', { params: { search, status, limit: 500 } });
      return textResult(`Retrieved ${data.customers.length} customer(s).`, data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not list customers: ${backendError(error)}` }] };
    }
  });

  server.registerTool('get_customer', {
    title: 'Get customer',
    description: 'Retrieve a customer by its MongoDB ObjectId.',
    inputSchema: z.object({ customerId: z.string().min(1).describe('Customer MongoDB ID') }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId }) => {
    try {
      const { data } = await api.get(`/customers/${customerId}`);
      return textResult('Customer retrieved successfully.', data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not retrieve customer: ${backendError(error)}` }] };
    }
  });

  server.registerTool('update_customer', {
    title: 'Update customer',
    description: 'Update fields on an existing customer. Only fields supplied by Claude are changed.',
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
      return textResult('Customer updated successfully.', data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not update customer: ${backendError(error)}` }] };
    }
  });

  server.registerTool('delete_customer', {
    title: 'Delete customer',
    description: 'PERMANENTLY and DESTRUCTIVELY deletes a customer. Claude should confirm user intent before calling this tool.',
    inputSchema: z.object({ customerId: z.string().min(1).describe('Customer MongoDB ID') }),
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId }) => {
    try {
      const { data } = await api.delete(`/customers/${customerId}`);
      return textResult('Customer deleted successfully.', data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not delete customer: ${backendError(error)}` }] };
    }
  });

  server.registerTool('get_dashboard_stats', {
    title: 'Get dashboard statistics',
    description: 'Retrieve live SmartFollow totals, new customers, conversions, and pending follow-ups.',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async () => {
    try {
      const { data } = await api.get('/customers/stats');
      return textResult('Dashboard statistics retrieved successfully.', data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not retrieve statistics: ${backendError(error)}` }] };
    }
  });

  server.registerTool('schedule_follow_up', {
    title: 'Schedule follow-up',
    description: 'Set or update a customer follow-up date and optionally append notes.',
    inputSchema: z.object({
      customerId: z.string().min(1),
      followUpDate: z.string().min(1).describe('ISO date or date/time'),
      notes: z.string().optional()
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ customerId, followUpDate, notes }) => {
    try {
      const updates: Record<string, unknown> = { nextFollowUp: followUpDate };
      if (notes !== undefined) updates.notes = notes;
      const { data } = await api.put(`/customers/${customerId}`, updates);
      return textResult('Follow-up scheduled successfully.', data);
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: `Could not schedule follow-up: ${backendError(error)}` }] };
    }
  });
}
