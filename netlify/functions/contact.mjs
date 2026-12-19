import { connect } from '@tidbcloud/serverless';

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const { name, email, vu_id, subject, message } = await req.json();
  if (!name || !email || !vu_id || !message) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  const url = `mysql://3DsCqmeqDtEg8wx.root:N8nko2963UgDZ4sp@gateway01.ap-northeast-1.prod.aws.tidbcloud.com:4000/contact_db`;
  const conn = connect({ url });

  await conn.execute(
    'INSERT INTO contact_messages (name, email, vu_id, subject, message) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), email.trim(), vu_id.trim(), subject?.trim() || null, message.trim()]
  );

  return new Response(JSON.stringify({ ok: true }), { status: 201 });
};
