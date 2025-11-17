const pool = require('../config/db');

// Student Services
async function getStudents() {
  try {
    const result = await pool.query("SELECT * FROM students ORDER BY id");
    return result.rows;
  } catch (error) {
    console.error("Error in getStudents:", error);
    throw error;
  }
}

async function getStudentById(id) {
  try {
    const result = await pool.query("SELECT * FROM students WHERE id = $1", [id]);
    return result.rows[0];
  } catch (error) {
    console.error("Error in getStudentById:", error);
    throw error;
  }
}

async function getStudentByUsername(username) {
  try {
    const result = await pool.query("SELECT * FROM students WHERE name = $1", [username]);
    return result.rows[0];
  } catch (error) {
    console.error("Error in getStudentByUsername:", error);
    throw error;
  }
}

async function createStudent(studentData) {
  try {
    const { name, phone, city, roll_no, section, branch } = studentData;
    const result = await pool.query(
      `INSERT INTO students (name, phone, city, roll_no, section, branch) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, phone, city, roll_no, section, branch]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error in createStudent:", error);
    throw error;
  }
}

async function updateStudent(id, studentData) {
  try {
    const { name, phone, city, roll_no, section, branch } = studentData;
    const result = await pool.query(
      `UPDATE students SET name = $1, phone = $2, city = $3, roll_no = $4, section = $5, branch = $6 
       WHERE id = $7 RETURNING *`,
      [name, phone, city, roll_no, section, branch, id]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error in updateStudent:", error);
    throw error;
  }
}

async function deleteStudent(id) {
  try {
    // First delete attendance records for this student
    await pool.query("DELETE FROM attendances WHERE student_id = $1", [id]);
    
    // Then delete the student
    const result = await pool.query(
      "DELETE FROM students WHERE id = $1 RETURNING id",
      [id]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error in deleteStudent:", error);
    throw error;
  }
}

// Subject Services
async function getSubjects() {
  try {
    const result = await pool.query("SELECT * FROM subjects ORDER BY name");
    return result.rows;
  } catch (error) {
    console.error("Error in getSubjects:", error);
    throw error;
  }
}

// Attendance Services - UPDATED FOR NEW TABLE STRUCTURE
async function getAttendance() {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             s.name as student_name, 
             s.roll_no, 
             s.section, 
             s.branch,
             sub.name as subject_name,
             sub.code as subject_code,
             u.username as marked_by_name
      FROM attendances a 
      LEFT JOIN students s ON a.student_id = s.id 
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.marked_by = u.id
      ORDER BY a.marked_at DESC, a.id DESC
    `);
    return result.rows;
  } catch (error) {
    console.error("Error in getAttendance:", error);
    throw error;
  }
}

async function getAttendanceByDate(date) {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             s.name as student_name, 
             s.roll_no, 
             s.section, 
             s.branch,
             sub.name as subject_name,
             sub.code as subject_code,
             u.username as marked_by_name
      FROM attendances a 
      LEFT JOIN students s ON a.student_id = s.id 
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.marked_by = u.id
      WHERE DATE(a.marked_at) = $1
      ORDER BY s.roll_no
    `, [date]);
    return result.rows;
  } catch (error) {
    console.error("Error in getAttendanceByDate:", error);
    throw error;
  }
}

async function getAttendanceByStudent(studentId) {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             s.name as student_name, 
             s.roll_no, 
             s.section, 
             s.branch,
             sub.name as subject_name,
             sub.code as subject_code,
             u.username as marked_by_name
      FROM attendances a 
      LEFT JOIN students s ON a.student_id = s.id 
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.marked_by = u.id
      WHERE a.student_id = $1
      ORDER BY a.marked_at DESC
    `, [studentId]);
    return result.rows;
  } catch (error) {
    console.error("Error in getAttendanceByStudent:", error);
    throw error;
  }
}

async function getAttendanceByStudentName(studentName) {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             s.name as student_name, 
             s.roll_no, 
             s.section, 
             s.branch,
             sub.name as subject_name,
             sub.code as subject_code,
             u.username as marked_by_name
      FROM attendances a 
      LEFT JOIN students s ON a.student_id = s.id 
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.marked_by = u.id
      WHERE s.name = $1
      ORDER BY a.marked_at DESC
    `, [studentName]);
    return result.rows;
  } catch (error) {
    console.error("Error in getAttendanceByStudentName:", error);
    throw error;
  }
}

async function getTodayAttendance() {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             s.name as student_name, 
             s.roll_no, 
             s.section, 
             s.branch,
             sub.name as subject_name,
             sub.code as subject_code,
             u.username as marked_by_name
      FROM attendances a 
      LEFT JOIN students s ON a.student_id = s.id 
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.marked_by = u.id
      WHERE DATE(a.marked_at) = CURRENT_DATE
      ORDER BY s.roll_no
    `);
    return result.rows;
  } catch (error) {
    console.error("Error in getTodayAttendance:", error);
    throw error;
  }
}

// NEW: Mark attendance with subject support
async function markAttendance(attendanceData) {
  try {
    const results = [];
    
    for (const record of attendanceData) {
      const { student_id, subject_id, status, marked_by } = record;
      
      // Validate student_id is a number
      const studentId = parseInt(student_id);
      const subjectId = parseInt(subject_id);
      const markedBy = parseInt(marked_by);
      
      if (isNaN(studentId) || isNaN(subjectId) || isNaN(markedBy)) {
        throw new Error(`Invalid IDs: student=${student_id}, subject=${subject_id}, marked_by=${marked_by}`);
      }
      
      // Check if attendance already exists for this student and subject today
      const existingRecord = await pool.query(
        `SELECT id FROM attendances 
         WHERE student_id = $1 AND subject_id = $2 AND DATE(marked_at) = CURRENT_DATE`,
        [studentId, subjectId]
      );
      
      if (existingRecord.rows.length > 0) {
        // Update existing record
        const result = await pool.query(
          `UPDATE attendances SET status = $1, marked_by = $2, marked_at = NOW() 
           WHERE student_id = $3 AND subject_id = $4 AND DATE(marked_at) = CURRENT_DATE 
           RETURNING *`,
          [status, markedBy, studentId, subjectId]
        );
        results.push(result.rows[0]);
      } else {
        // Insert new record
        const result = await pool.query(
          `INSERT INTO attendances (student_id, subject_id, status, marked_by, marked_at) 
           VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
          [studentId, subjectId, status, markedBy]
        );
        results.push(result.rows[0]);
      }
    }
    
    return results;
  } catch (error) {
    console.error("Error in markAttendance:", error);
    throw error;
  }
}

async function updateAttendanceRecord(recordId, status, marked_by) {
  try {
    const result = await pool.query(
      `UPDATE attendances SET status = $1, marked_by = $2, marked_at = NOW() 
       WHERE id = $3 RETURNING *`,
      [status, marked_by, recordId]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error in updateAttendanceRecord:", error);
    throw error;
  }
}

// Dashboard/Statistics Services
async function getAttendanceStats() {
  try {
    const totalStudents = await pool.query("SELECT COUNT(*) FROM students");
    const totalAttendance = await pool.query("SELECT COUNT(*) FROM attendances");
    const todayAttendance = await pool.query(
      "SELECT COUNT(*) FROM attendances WHERE DATE(marked_at) = CURRENT_DATE"
    );
    
    // Get today's attendance summary
    const todaySummary = await pool.query(`
      SELECT status, COUNT(*) as count 
      FROM attendances 
      WHERE DATE(marked_at) = CURRENT_DATE 
      GROUP BY status
    `);
    
    // Get total subjects
    const totalSubjects = await pool.query("SELECT COUNT(*) FROM subjects");
    
    return {
      totalStudents: parseInt(totalStudents.rows[0].count),
      totalSubjects: parseInt(totalSubjects.rows[0].count),
      totalAttendanceRecords: parseInt(totalAttendance.rows[0].count),
      todayRecords: parseInt(todayAttendance.rows[0].count),
      todaySummary: todaySummary.rows
    };
  } catch (error) {
    console.error("Error in getAttendanceStats:", error);
    throw error;
  }
}

module.exports = {
  // Student functions
  getStudents,
  getStudentById,
  getStudentByUsername,
  createStudent,
  updateStudent,
  deleteStudent,
  
  // Subject functions
  getSubjects,
  
  // Attendance functions
  getAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  getAttendanceByStudentName,
  getTodayAttendance,
  markAttendance,
  updateAttendanceRecord,
  
  // Statistics functions
  getAttendanceStats
};