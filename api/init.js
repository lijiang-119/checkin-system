// 初始化数据 API
import { 
  getDepartments, 
  getEmployees, 
  getRecords, 
  initDefaultData 
} from '../lib/redis.js';

export default async function handler(req, res) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    // 初始化默认数据（如果为空）
    const initResult = await initDefaultData();
    
    // 获取今天的日期
    const today = new Date().toISOString().split('T')[0];
    
    // 并行获取数据
    const [departments, employees, records] = await Promise.all([
      getDepartments(),
      getEmployees(),
      getRecords(today),
    ]);
    
    res.status(200).json({
      departments,
      employees,
      records,
      today,
      initResult,
    });
  } catch (error) {
    console.error('Init error:', error);
    res.status(500).json({ error: error.message });
  }
}
