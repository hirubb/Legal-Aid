const PostService = require('../Services/postServices');

// Validate post creation data
const validateCreatePost = (req, res, next) => {
  const { title, description, tags } = req.body;

  // Basic validation
  const validation = PostService.validatePostData({ title, description, tags });
  
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  // Sanitize data
  req.body.title = title.trim();
  req.body.description = description.trim();
  
  if (tags && Array.isArray(tags)) {
    req.body.tags = tags.map(tag => tag.trim()).filter(tag => tag.length > 0);
  }

  next();
};

// Validate post update data
const validateUpdatePost = (req, res, next) => {
  const allowedFields = ['title', 'description', 'tags', 'category', 'priority', 'isAnswered'];
  const updates = {};

  // Filter only allowed fields
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  req.body = updates;

  // Validate if there are updates to validate
  if (updates.title || updates.description || updates.tags) {
    const validation = PostService.validatePostData(updates);
    
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
  }

  next();
};

// Validate MongoDB ObjectId
const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid post ID format'
    });
  }

  next();
};

// Rate limiting middleware (simple implementation)
const createRateLimit = () => {
  const requests = new Map();
  
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowMs = 15 * 60 * 1000; // 15 minutes
    const maxRequests = 10; // Max 10 post creations per 15 minutes

    if (!requests.has(ip)) {
      requests.set(ip, []);
    }

    const userRequests = requests.get(ip);
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((validRequests[0] + windowMs - now) / 1000)
      });
    }

    validRequests.push(now);
    requests.set(ip, validRequests);

    next();
  };
};

module.exports = {
  validateCreatePost,
  validateUpdatePost,
  validateObjectId,
  createRateLimit
};
