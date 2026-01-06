const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const dataToValidate = req[source];
    
    const { error, value } = schema.validate(dataToValidate);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details.map(detail => detail.message)
      });
    }
    
    if (source === 'body') {
      req.validatedBody = value;
    } else if (source === 'query') {
      req.validatedQuery = value;
    } else if (source === 'params') {
      req.validatedParams = value;
    }
    
    next();
  };
};

module.exports = {
  validate
};