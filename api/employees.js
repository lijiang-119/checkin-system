// 员工管理 API
import { 
  getEmployees, 
  addEmployee, 
  deleteEmployee, 
  batchAddEmployees 
} from '../lib/redis.js';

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
      const employees = await getEmployees();
      res.status(200).json({
        success: true,
        employees,
      });
    } else if (req.method === 'POST') {
      const { name, dept, list } = req.body;
      
      if (list && Array.isArray(list)) {
        // 批量导入
        const added = await batchAddEmployees(list);
        res.status(200).json({
          success: true,
          message: `成功导入 ${added.length} 名员工`,
          added,
        });
      } else if (name && dept) {
        // 单个添加
        await addEmployee(name, dept);
        res.status(200).json({
          success: true,
          message: '员工添加成功',
        });
      } else {
        res.status(400).json({ error: '缺少姓名或部门' });
      }
    } else if (req.method === 'DELETE') {
      const { name } = req.query;
      
      if (!name) {
        return res.status(400).json({ error: '缺少员工姓名' });
      }
      
      await deleteEmployee(name);
      res.status(200).json({
        success: true,
        message: '员工已删除',
      });
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Employees API error:', error);
    res.status(500).json({ error: error.message });
  }
}
