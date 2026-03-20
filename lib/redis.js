// Redis 连接封装 - 使用 @vercel/kv
import { createClient } from '@vercel/kv';

// 创建 Redis 客户端
const kv = createClient({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

// 部门管理
export async function getDepartments() {
  const depts = await kv.smembers('departments');
  return depts.sort();
}

export async function addDepartment(name) {
  await kv.sadd('departments', name);
}

export async function deleteDepartment(name) {
  await kv.srem('departments', name);
  // 删除该部门下的员工
  const employees = await getEmployees();
  for (const emp of employees) {
    if (emp.dept === name) {
      await kv.hdel('employees', emp.name);
    }
  }
}

// 员工管理
export async function getEmployees() {
  const empData = await kv.hgetall('employees');
  if (!empData) return [];
  
  const employees = [];
  let id = 1;
  for (const [name, data] of Object.entries(empData)) {
    try {
      const parsed = JSON.parse(data);
      employees.push({
        id: id++,
        name,
        dept: parsed.dept,
        createdAt: parsed.createdAt,
      });
    } catch (e) {
      // 兼容旧数据格式
      employees.push({
        id: id++,
        name,
        dept: data,
        createdAt: Date.now(),
      });
    }
  }
  return employees.sort((a, b) => a.dept.localeCompare(b.dept) || a.name.localeCompare(b.name));
}

export async function addEmployee(name, dept) {
  const exists = await kv.hget('employees', name);
  if (exists) {
    throw new Error('员工已存在');
  }
  await kv.hset('employees', {
    [name]: JSON.stringify({ dept, createdAt: Date.now() }),
  });
}

export async function deleteEmployee(name) {
  await kv.hdel('employees', name);
}

export async function batchAddEmployees(list) {
  const added = [];
  for (const { name, dept } of list) {
    const exists = await kv.hget('employees', name);
    if (!exists) {
      await kv.hset('employees', {
        [name]: JSON.stringify({ dept, createdAt: Date.now() }),
      });
      // 同时添加部门
      await kv.sadd('departments', dept);
      added.push({ name, dept });
    }
  }
  return added;
}

// 打卡记录管理
export function getRecordKey(date) {
  return `records:${date}`;
}

export async function getRecords(date) {
  const key = getRecordKey(date);
  const data = await kv.get(key);
  if (!data) return [];
  
  try {
    const records = JSON.parse(data);
    return Array.isArray(records) ? records : [];
  } catch (e) {
    return [];
  }
}

export async function getAllRecords() {
  // 获取最近 30 天的记录
  const records = [];
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayRecords = await getRecords(dateStr);
    records.push(...dayRecords);
  }
  return records.sort((a, b) => b.timestamp - a.timestamp);
}

export async function addRecord(record) {
  const { date, name } = record;
  const key = getRecordKey(date);
  
  // 获取现有记录
  let records = await getRecords(date);
  
  // 检查是否已存在（同一天同一人）
  const existingIndex = records.findIndex(r => r.name === name);
  if (existingIndex >= 0) {
    // 覆盖
    records[existingIndex] = { ...record, id: records[existingIndex].id };
  } else {
    // 新增
    const newId = records.length > 0 ? Math.max(...records.map(r => r.id || 0)) + 1 : 1;
    records.push({ ...record, id: newId });
  }
  
  // 保存
  await kv.set(key, JSON.stringify(records));
  
  return existingIndex >= 0 ? records[existingIndex] : records[records.length - 1];
}

export async function deleteRecord(date, id) {
  const key = getRecordKey(date);
  let records = await getRecords(date);
  records = records.filter(r => r.id !== id);
  await kv.set(key, JSON.stringify(records));
}

// 初始化默认数据
export async function initDefaultData() {
  const existingDepts = await getDepartments();
  if (existingDepts.length === 0) {
    // 初始化部门
    const defaultDepts = ['综合部', '维保一部', '维保二部'];
    for (const dept of defaultDepts) {
      await kv.sadd('departments', dept);
    }
    
    // 初始化员工
    const defaultEmployees = [
      // 综合部
      ['余凤霞', '综合部'], ['王引莉', '综合部'], ['陈鑫', '综合部'],
      ['罗翠梅', '综合部'], ['李诚', '综合部'], ['唐毅', '综合部'],
      // 维保一部
      ['李东', '维保一部'], ['王尧', '维保一部'], ['李康洁', '维保一部'],
      ['付杨', '维保一部'], ['欧承灵', '维保一部'], ['孙志祥', '维保一部'],
      ['蒋彬彬', '维保一部'], ['徐龙', '维保一部'], ['叶小平', '维保一部'],
      ['曾相萍', '维保一部'], ['侯建华', '维保一部'], ['李兴川', '维保一部'],
      ['李勋科', '维保一部'], ['袁吉林', '维保一部'],
      // 维保二部
      ['陶林', '维保二部'], ['程亮', '维保二部'], ['沈德财', '维保二部'],
      ['陶伟', '维保二部'], ['王腾', '维保二部'], ['王扬', '维保二部'],
      ['方春', '维保二部'], ['邹龙', '维保二部'], ['杨竣麟', '维保二部'],
      ['夏世林', '维保二部'], ['赵虹瑞', '维保二部'],
    ];
    
    for (const [name, dept] of defaultEmployees) {
      await kv.hset('employees', {
        [name]: JSON.stringify({ dept, createdAt: Date.now() }),
      });
    }
    
    return { initialized: true, depts: defaultDepts.length, employees: defaultEmployees.length };
  }
  return { initialized: false };
}

export { kv };
