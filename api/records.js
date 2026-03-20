// 记录查询和删除 API
import { getAllRecords, getRecords, deleteRecord } from '../lib/redis.js';

export default async function handler(req, res) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    if (req.method === 'GET') {
      // 获取记录
      const { date, all } = req.query;
      
      let records;
      if (all === 'true') {
        records = await getAllRecords();
      } else if (date) {
        records = await getRecords(date);
      } else {
        // 默认返回最近30天的记录
        records = await getAllRecords();
      }
      
      res.status(200).json({
        success: true,
        records,
        count: records.length,
      });
    } else if (req.method === 'DELETE') {
      // 删除记录
      const { date, id } = req.query;
      
      if (!date || !id) {
        return res.status(400).json({ error: '缺少日期或记录ID' });
      }
      
      await deleteRecord(date, parseInt(id));
      
      res.status(200).json({
        success: true,
        message: '记录已删除',
      });
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Records API error:', error);
    res.status(500).json({ error: error.message });
  }
}
