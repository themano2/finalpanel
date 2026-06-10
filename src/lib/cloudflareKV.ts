export const cloudflareKV = {
  async get(key: string) {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/storage/kv/namespaces/${process.env.CF_NAMESPACE_ID}/values/${key}`, {
      headers: { 'Authorization': `Bearer ${process.env.CF_API_TOKEN}` }
    });
    if (!res.ok) return null;
    return await res.json().catch(() => null);
  },

  async put(key: string, value: any) {
    await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/storage/kv/namespaces/${process.env.CF_NAMESPACE_ID}/values/${key}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${process.env.CF_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(value)
    });
  },

  async delete(key: string) {
    await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/storage/kv/namespaces/${process.env.CF_NAMESPACE_ID}/values/${key}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${process.env.CF_API_TOKEN}` }
    });
  },

  async list(prefix = '') {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/storage/kv/namespaces/${process.env.CF_NAMESPACE_ID}/keys?prefix=${prefix}`, {
      headers: { 'Authorization': `Bearer ${process.env.CF_API_TOKEN}` }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.result || [];
  },

  async getAllUsers() {
    const keys = await this.list('user:');
    const users = [];
    for (const keyObj of keys) {
      const user = await this.get(keyObj.name);
      if (user) users.push(user);
    }
    return users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getAllResellers() {
    const keys = await this.list('reseller:');
    const resellers = [];
    for (const keyObj of keys) {
      const reseller = await this.get(keyObj.name);
      if (reseller) resellers.push(reseller);
    }
    return resellers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getAllServers() {
    const keys = await this.list('server:');
    const servers = [];
    for (const keyObj of keys) {
      const server = await this.get(keyObj.name);
      if (server) servers.push(server);
    }
    return servers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
};
