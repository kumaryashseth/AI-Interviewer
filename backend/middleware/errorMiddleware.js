

export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHnadler =(error,req,res,next)=>{
  const statusCode=res.statusCode === 200?500:res.statusCode;
  res.status(statusCode);
  res.json({
    message:error.message,
    stack:process.env.NODE_ENV==="development"?error.stack:""
  })
}