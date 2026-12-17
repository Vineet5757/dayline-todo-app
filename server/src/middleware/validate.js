// Validates and replaces req[source] with the parsed (typed, stripped) result.
// Because every field is parsed into a primitive, operator objects such as
// { "$gt": "" } sent by a client can never reach a MongoDB query.
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) return next(result.error);
  req[source] = result.data;
  next();
};
