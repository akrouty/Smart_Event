import {
  Box,
  Button,
  Field,
  Grid,
  GridItem,
  Input,
  NativeSelect,
  Stack,
  Textarea,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { darkFieldProps, darkSelectProps } from "../common/formStyles";
import { toaster } from "../common/toaster";
import ImageUploadBox from "./ImageUploadBox";

const statuses = ["draft", "pending_approval", "published", "cancelled", "completed", "rejected"];

const toDateInput = (value) => {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
};

const getCategoryId = (category) => (typeof category === "object" ? category?._id : category) || "";

const defaultValues = {
  title: "",
  shortDescription: "",
  description: "",
  category: "",
  venue: "",
  city: "",
  country: "",
  address: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  price: "",
  capacity: "",
  status: "draft",
  tags: "",
};

export default function EventForm({
  initialValues,
  categories = [],
  onSubmit,
  submitLabel = "Save event",
  successMessage = "Event saved",
  redirectTo = "/organizer/events",
}) {
  const navigate = useNavigate();
  const [form, setForm] = useState(defaultValues);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!initialValues) return;
    setForm({
      ...defaultValues,
      title: initialValues.title || "",
      shortDescription: initialValues.shortDescription || "",
      description: initialValues.description || "",
      category: getCategoryId(initialValues.category),
      venue: initialValues.location?.venue || "",
      city: initialValues.location?.city || "",
      country: initialValues.location?.country || "",
      address: initialValues.location?.address || "",
      startDate: toDateInput(initialValues.startDate),
      endDate: toDateInput(initialValues.endDate),
      startTime: initialValues.startTime || "",
      endTime: initialValues.endTime || "",
      price: initialValues.price ?? "",
      capacity: initialValues.capacity ?? "",
      status: initialValues.status || "draft",
      tags: Array.isArray(initialValues.tags) ? initialValues.tags.join(", ") : "",
    });
  }, [initialValues]);

  const requiredFields = useMemo(() => ["title", "description", "category", "city", "country", "startDate", "price", "capacity"], []);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    requiredFields.forEach((field) => {
      if (String(form[field] ?? "").trim() === "") nextErrors[field] = "Required";
    });
    if (Number(form.price) < 0) nextErrors.price = "Price cannot be negative";
    if (Number(form.capacity) < 1) nextErrors.capacity = "Capacity must be at least 1";
    if (form.endDate && form.startDate && new Date(form.endDate) < new Date(form.startDate)) {
      nextErrors.endDate = "End date cannot be before start date";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildFormData = () => {
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) formData.append(key, value);
    });
    if (image) formData.append("image", image);
    return formData;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(buildFormData());
      toaster.create({ title: successMessage, type: "success" });
      navigate(redirectTo);
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to save event", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap="5">
        <Field.Root invalid={Boolean(errors.title)}>
          <Field.Label>Title</Field.Label>
          <Input name="title" value={form.title} onChange={updateField} placeholder="Summer music night" {...darkFieldProps} />
          <Field.ErrorText>{errors.title}</Field.ErrorText>
        </Field.Root>

        <Field.Root invalid={Boolean(errors.category)}>
          <Field.Label>Category</Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field name="category" value={form.category} onChange={updateField} {...darkSelectProps}>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{errors.category}</Field.ErrorText>
        </Field.Root>

        <GridItem colSpan={{ base: 1, lg: 2 }}>
          <Field.Root>
            <Field.Label>Short description</Field.Label>
            <Input name="shortDescription" value={form.shortDescription} onChange={updateField} placeholder="A concise event summary" {...darkFieldProps} />
          </Field.Root>
        </GridItem>

        <GridItem colSpan={{ base: 1, lg: 2 }}>
          <Field.Root invalid={Boolean(errors.description)}>
            <Field.Label>Description</Field.Label>
            <Textarea name="description" value={form.description} onChange={updateField} minH="160px" placeholder="Full event details" {...darkFieldProps} />
            <Field.ErrorText>{errors.description}</Field.ErrorText>
          </Field.Root>
        </GridItem>

        {["venue", "city", "country", "address"].map((field) => (
          <Field.Root key={field} invalid={Boolean(errors[field])}>
            <Field.Label textTransform="capitalize">{field}</Field.Label>
            <Input name={field} value={form[field]} onChange={updateField} placeholder={field === "address" ? "Street address" : field} {...darkFieldProps} />
            <Field.ErrorText>{errors[field]}</Field.ErrorText>
          </Field.Root>
        ))}

        {["startDate", "endDate", "startTime", "endTime"].map((field) => (
          <Field.Root key={field} invalid={Boolean(errors[field])}>
            <Field.Label>{field.replace(/([A-Z])/g, " $1")}</Field.Label>
            <Input name={field} type={field.includes("Time") ? "time" : "date"} value={form[field]} onChange={updateField} {...darkFieldProps} />
            <Field.ErrorText>{errors[field]}</Field.ErrorText>
          </Field.Root>
        ))}

        <Field.Root invalid={Boolean(errors.price)}>
          <Field.Label>Price</Field.Label>
          <Input name="price" type="number" min="0" step="0.01" value={form.price} onChange={updateField} {...darkFieldProps} />
          <Field.ErrorText>{errors.price}</Field.ErrorText>
        </Field.Root>

        <Field.Root invalid={Boolean(errors.capacity)}>
          <Field.Label>Capacity</Field.Label>
          <Input name="capacity" type="number" min="1" value={form.capacity} onChange={updateField} {...darkFieldProps} />
          <Field.ErrorText>{errors.capacity}</Field.ErrorText>
        </Field.Root>

        <Field.Root>
          <Field.Label>Status</Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field name="status" value={form.status} onChange={updateField} {...darkSelectProps}>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.replace(/_/g, " ")}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>

        <Field.Root>
          <Field.Label>Tags</Field.Label>
          <Input name="tags" value={form.tags} onChange={updateField} placeholder="conference, tech, workshop" {...darkFieldProps} />
        </Field.Root>

        <GridItem colSpan={{ base: 1, lg: 2 }}>
          <Field.Root>
            <Field.Label>Event image</Field.Label>
            <ImageUploadBox value={image} existingImage={initialValues?.image} onChange={setImage} />
          </Field.Root>
        </GridItem>
      </Grid>

      <Stack align="flex-end" mt="8">
        <Button type="submit" loading={isSubmitting} minW="160px">
          {submitLabel}
        </Button>
      </Stack>
    </Box>
  );
}
