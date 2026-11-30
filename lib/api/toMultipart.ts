// Content records with a file: with one the request is multipart, the fields going as
// JSON in "data". Without one it stays a normal JSON request.
export function toMultipart<T extends object>(payload: T, file?: File, field = "image"): T | FormData {
  if (!file) return payload;
  const form = new FormData();
  form.append("data", JSON.stringify(payload));
  form.append(field, file);
  return form;
}
