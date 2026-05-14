import slugify from "slugify";

export const generateSlug = (text) => {
  return slugify(text || "", {
    lower: true,
    strict: true,
    trim: true,
  });
};

export const generateUniqueSlug = async (Model, text, options = {}) => {
  const { field = "slug", excludeId } = options;
  const baseSlug = generateSlug(text);
  let slug = baseSlug || "item";
  let suffix = 1;

  while (
    await Model.exists({
      [field]: slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${baseSlug || "item"}-${suffix}`;
    suffix += 1;
  }

  return slug;
};

export default generateSlug;
