const {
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
} = require('../controllers/controller');

module.exports = async function(fastify, options) {
  // Student routes
  fastify.get('/students', getStudentsList);
  fastify.get('/students/:id', getStudentByIdController);
  fastify.post('/students', createStudentController);
  fastify.put('/students/:id', updateStudentController);
  fastify.delete('/students/:id', deleteStudentController);
  
  // Subject routes
  fastify.get('/subjects', getSubjectsList);
  
  // Attendance routes
  fastify.get('/attendance', getAttendanceList);
  fastify.get('/attendance/today', getTodayAttendanceController);
  fastify.get('/attendance/date/:date', getAttendanceByDateController);
  fastify.get('/attendance/student/:studentId', getAttendanceByStudentController);
  fastify.get('/attendance/student-name/:studentName', getAttendanceByStudentNameController);
  fastify.post('/attendance', markAttendanceController);
  fastify.put('/attendance/:id', updateAttendanceController);
  
  // Statistics routes
  fastify.get('/stats', getStatsController);
};