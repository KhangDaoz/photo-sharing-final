import jwt from 'jsonwebtoken';

const JWT_SECRET = 'somethingimportant';

export function verifyToken(req, res, next) {
  const token = req.headers['authorization'];
  if(typeof token !== 'undefined') {
    jwt.verify(token.split(' ')[1], JWT_SECRET, (error, authData) => {
      if(error) {
        console.log(error.message);
        res.status(403).json({ message: 'Invalid token'});
      }
      else {
        req.user = authData;
        next();
      }
    })
  }
  else {
    res.status(403).json({ message: 'No token provided'});
  }
}