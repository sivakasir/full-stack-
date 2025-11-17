const {
  getStudents,
  getStudentById,
  getStudentByUsername,
  createStudent,
  updateStudent,
  deleteStudent,
  getSubjects,
  getAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  getAttendanceByStudentName,
  getTodayAttendance,
  markAttendance,
  updateAttendanceRecord,
  getAttendanceStats
} = require('../services/services');

// Student Controllers
async function getStudentsList(request, reply) {
  try {
    const students = await getStudents();
    return reply.code(200).send(students);
  } catch (error) {
    console.error('Error in getStudentsList:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function getStudentByIdController(request, reply) {
  try {
    const { id } = request.params;
    const student = await getStudentById(parseInt(id));
    if (!student) {
      return reply.code(404).send({ error: 'Student not found' });
    }
    return reply.code(200).send(student);
  } catch (error) {
    console.error('Error in getStudentByIdController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function createStudentController(request, reply) {
  try {
    const student = await createStudent(request.body);
    return reply.code(201).send(student);
  } catch (error) {
    console.error('Error in createStudentController:', error);
    if (error.code === '23505') {
      return reply.code(400).send({ error: 'Student with this roll number already exists' });
    }
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function updateStudentController(request, reply) {
  try {
    const { id } = request.params;
    const student = await updateStudent(parseInt(id), request.body);
    if (!student) {
      return reply.code(404).send({ error: 'Student not found' });
    }
    return reply.code(200).send(student);
  } catch (error) {
    console.error('Error in updateStudentController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function deleteStudentController(request, reply) {
  try {
    const { id } = request.params;
    const result = await deleteStudent(parseInt(id));
    if (!result) {
      return reply.code(404).send({ error: 'Student not found' });
    }
    return reply.code(200).send({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error in deleteStudentController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

// Subject Controllers
async function getSubjectsList(request, reply) {
  try {
    const subjects = await getSubjects();
    return reply.code(200).send(subjects);
  } catch (error) {
    console.error('Error in getSubjectsList:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

// Attendance Controllers
async function getAttendanceList(request, reply) {
  try {
    const attendance = await getAttendance();
    return reply.code(200).send(attendance);
  } catch (error) {
    console.error('Error in getAttendanceList:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function getAttendanceByDateController(request, reply) {
  try {
    const { date } = request.params;
    const attendance = await getAttendanceByDate(date);
    return reply.code(200).send(attendance);
  } catch (error) {
    console.error('Error in getAttendanceByDateController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function getAttendanceByStudentController(request, reply) {
  try {
    const { studentId } = request.params;
    const attendance = await getAttendanceByStudent(parseInt(studentId));
    return reply.code(200).send(attendance);
  } catch (error) {
    console.error('Error in getAttendanceByStudentController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function getAttendanceByStudentNameController(request, reply) {
  try {
    const { studentName } = request.params;
    const attendance = await getAttendanceByStudentName(studentName);
    return reply.code(200).send(attendance);
  } catch (error) {
    console.error('Error in getAttendanceByStudentNameController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

async function getTodayAttendanceController(request, reply) {
  try {
    const attendance = await getTodayAttendance();
    return reply.code(200).send(attendance);
  } catch (error) {
    console.error('Error in getTodayAttendanceController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

// Updated markAttendanceController with subject support
async function markAttendanceController(request, reply) {
  try {
    const attendanceData = request.body;
    
    // Validate attendance data
    if (!Array.isArray(attendanceData) || attendanceData.length === 0) {
      return reply.code(400).send({ error: 'Attendance data is required' });
    }

    // Validate each record has required fields
    for (const record of attendanceData) {
      if (!record.student_id || isNaN(parseInt(record.student_id))) {
        return reply.code(400).send({ error: 'Invalid student ID in attendance data' });
      }
      if (!record.subject_id || isNaN(parseInt(record.subject_id))) {
        return reply.code(400).send({ error: 'Invalid subject ID in attendance data' });
      }
      if (!record.status || !['present', 'absent', 'late'].includes(record.status)) {
        return reply.code(400).send({ error: 'Invalid status in attendance data' });
      }
    }

    // Add default marked_by since no authentication
    const attendanceWithUser = attendanceData.map(record => ({
      ...record,
      student_id: parseInt(record.student_id),
      subject_id: parseInt(record.subject_id),
      marked_by: 4 // Default to Admin user ID
    }));

    console.log('Marking attendance with data:', attendanceWithUser);
    
    const attendance = await markAttendance(attendanceWithUser);
    
    console.log('Attendance marked successfully:', attendance);
    
    return reply.code(201).send({
      message: 'Attendance submitted successfully!',
      data: attendance
    });
  } catch (error) {
    console.error('Error in markAttendanceController:', error);
    return reply.code(500).send({ error: 'Internal Server Error: ' + error.message });
  }
}

// Updated updateAttendanceController
async function updateAttendanceController(request, reply) {
  try {
    const { id } = request.params;
    const { status } = request.body;
    
    const attendance = await updateAttendanceRecord(parseInt(id), status, 4); // Default to Admin
    if (!attendance) {
      return reply.code(404).send({ error: 'Attendance record not found' });
    }
    return reply.code(200).send(attendance);
  } catch (error) {
    console.error('Error in updateAttendanceController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

// Statistics Controller
async function getStatsController(request, reply) {
  try {
    const stats = await getAttendanceStats();
    return reply.code(200).send(stats);
  } catch (error) {
    console.error('Error in getStatsController:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}

module.exports = {
  getStudentsList,
  getStudentByIdController,
  createStudentController,
  updateStudentController,
  deleteStudentController,
  getSubjectsList,
  getAttendanceList,
  getAttendanceByDateController,
  getAttendanceByStudentController,
  getAttendanceByStudentNameController,
  getTodayAttendanceController,
  markAttendanceController,
  updateAttendanceController,
  getStatsController
};