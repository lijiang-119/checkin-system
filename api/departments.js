// 部门管理 API
import { getDepartments, addDepartment, deleteDepartment } from '../lib/redis.js';

export default async function handler(req, res) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    if (req.method === 'GET') {
      const departments = await getDepartments();
      res.status(200).json({
        success: true,
        departments,
      });
    } else if (req.method === 'POST') {
      const { name } = req.body;
      
      if (!name) {
        return res.status(400).json({ error: '缺少部门名称' });
      }
      
      await addDepartment(name);
      res.status(200).json({
        success: true,
        message: '部门添加成功',
      });
    } else if (req.method === 'DELETE') {
      const { name } = req.query;
      
      if (!name) {
        return res.status(400).json({ error: '缺少部门名称' });
      }
      
      await deleteDepartment(name);
      res.status(200).json({
        success: true,
        message: '部门已删除',
      });
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Departments API error:', error);
    res.status(500).json({ error: error.message });
  }
}
