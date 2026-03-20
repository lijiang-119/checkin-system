// 打卡提交 API
import { addRecord, getRecords } from '../lib/redis.js';

export default async function handler(req, res) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const { date, name, dept, type, remark, img, submitTime } = req.body;
    
    // 验证必填字段
    if (!date || !name || !dept || !type) {
      return res.status(400).json({ error: '缺少必填字段' });
    }
    
    // 检查图片
    if (!img) {
      return res.status(400).json({ error: '请上传完成截图' });
    }
    
    // 创建记录
    const record = {
      date,
      name,
      dept,
      type,
      remark: remark || '',
      img,
      submit_time: submitTime || new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
    };
    
    // 保存记录
    const savedRecord = await addRecord(record);
    
    res.status(200).json({
      success: true,
      record: savedRecord,
      message: '打卡成功',
    });
  } catch (error) {
    console.error('Checkin error:', error);
    res.status(500).json({ error: error.message });
  }
}
