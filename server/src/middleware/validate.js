export function validate(schema, where = "body") {
  return (req, res, next) => {
    try {
      const data = schema.parse(req[where]);
      req[where] = data;
      next();
    } catch (e) {
      res.status(400);
      next(new Error(e.errors?.[0]?.message || "Validation error"));
    }
  };
}
