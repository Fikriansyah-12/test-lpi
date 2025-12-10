const employeeService = require('../services/employee.service');

exports.getAllEmployees = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const result = await employeeService.getAllEmployees({
      page: Number(page),
      limit: Number(limit),
      search,
    });
    res.status(200).json({
      message: 'Employees retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee = await employeeService.getEmployeeById(id);
    res.status(200).json({
      message: 'Employee retrieved successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

exports.createEmployee = async (req, res, next) => {
  try {
    const { fullName, email, phone, position, address } = req.body;
    
    if (!fullName) {
      return res.status(400).json({
        message: 'fullName is required',
      });
    }

    const userId = req.user?.id; 
    
    let photoPath = null;
    
    const file = req.files?.photo?.[0] || req.files?.photoPath?.[0];
    
    if (file) {
      try {
        const uploadResult = await employeeService.uploadToCloudinary(file.buffer, {
          folder: 'employees',
          public_id: `employee_${Date.now()}`,
          resource_type: 'image',
        });
        photoPath = uploadResult.secure_url;
      } catch (err) {
        console.error('Cloudinary upload error:', err);
        return res.status(400).json({
          message: 'Failed to upload photo',
          error: err.message,
        });
      }
    }

    const employee = await employeeService.createEmployee(
      {
        fullName,
        email,
        phone,
        position,
        address,
        photoPath,
      },
      userId
    );

    res.status(201).json({
      message: 'Employee created successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, email, phone, position, address, photoPath } = req.body;

    const employee = await employeeService.updateEmployee(id, {
      fullName,
      email,
      phone,
      position,
      address,
      photoPath,
    });

    res.status(200).json({
      message: 'Employee updated successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    await employeeService.deleteEmployee(id);

    res.status(200).json({
      message: 'Employee deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

exports.uploadEmployeePhoto = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: 'No file uploaded',
      });
    }

    const employee = await employeeService.uploadEmployeePhoto(id, req.file);

    res.status(200).json({
      message: 'Employee photo uploaded successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
