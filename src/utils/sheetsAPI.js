const SHEET_ID = '1Jrw9Slc0N8SrP5C1lUgeV_t6kcXY6HmFbeodXiuY3yk';
const BASE_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?`;

// Fetch data from a specific sheet tab
export const fetchSheetData = async (sheetName) => {
  try {
    const query = encodeURIComponent('SELECT *');
    const url = `${BASE_URL}sheet=${sheetName}&tq=${query}`;
    
    const response = await fetch(url);
    const text = await response.text();
    
    const json = JSON.parse(text.substring(47).slice(0, -2));
    const rows = json.table.rows;
    
    if (rows.length === 0) return [];
    
    // First row is headers - extract them
    const headers = rows[0].c.map(cell => {
      if (!cell || !cell.v) return '';
      return String(cell.v).trim();
    });
    
    console.log(`${sheetName} headers:`, headers); // Debug
    
    // Convert remaining rows to objects
    const data = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        const cell = row.c[index];
        obj[header] = cell && cell.v !== null ? cell.v : '';
      });
      return obj;
    });
    
    return data;
  } catch (error) {
    console.error(`Error fetching ${sheetName}:`, error);
    return [];
  }
};

// Get all data
export const getAllData = async () => {
  const [users, incidents, config] = await Promise.all([
    fetchSheetData('Users'),
    fetchSheetData('Incidents'),
    fetchSheetData('Config')
  ]);
  
  console.log('First incident:', incidents[0]); // Debug
  
  return { users, incidents, config };
};

// Validate login
export const validateLogin = async (username, password) => {
  const users = await fetchSheetData('Users');
  
  const user = users.find(
    u => u.Username?.trim() === username.trim() && 
         u.Password?.trim() === password.trim()
  );
  
  if (user) {
    return {
      success: true,
      username: user.Username,
      role: user.Role,
      region: user.Region
    };
  }
  
  return { success: false, message: 'Invalid credentials' };
};

// Filter incidents by user role
export const filterIncidentsByRole = (incidents, userData) => {
  if (!incidents || incidents.length === 0) return [];
  
  if (userData.role === 'Admin') {
    return incidents;
  }
  
  return incidents.filter(inc => inc.Region === userData.region);
};