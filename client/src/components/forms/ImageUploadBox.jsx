import { Box, Button, HStack, Image, Input, Stack, Text } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { FiImage, FiTrash2, FiUpload } from "react-icons/fi";
import getAssetUrl from "../../utils/getAssetUrl";

export default function ImageUploadBox({ value, existingImage, onChange }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [objectUrl, setObjectUrl] = useState("");
  const previewUrl = objectUrl || getAssetUrl(existingImage);

  useEffect(() => {
    setImageFailed(false);
    if (!value) {
      setObjectUrl("");
      return undefined;
    }

    const nextUrl = URL.createObjectURL(value);
    setObjectUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [value, existingImage]);

  const selectFile = (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) return;
    onChange?.(file);
  };

  return (
    <Stack gap="3">
      <Input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        display="none"
        onChange={(event) => selectFile(event.target.files?.[0])}
      />
      <Box
        role="button"
        tabIndex={0}
        borderWidth="1px"
        borderColor={isDragging ? "app.accent" : "app.border"}
        borderStyle="dashed"
        borderRadius="8px"
        bg="bg.subtle"
        minH="220px"
        overflow="hidden"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => event.key === "Enter" && inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          selectFile(event.dataTransfer.files?.[0]);
        }}
      >
        {previewUrl && !imageFailed ? (
          <Image src={previewUrl} alt="Event preview" w="100%" h="260px" objectFit="cover" onError={() => setImageFailed(true)} />
        ) : (
          <Stack align="center" justify="center" minH="220px" gap="3" color="app.muted">
            <FiImage size="34" />
            <Text fontWeight="800" color="app.text">
              Drop event image here
            </Text>
            <Text fontSize="sm">JPG, PNG, or WebP</Text>
          </Stack>
        )}
      </Box>
      <HStack>
        <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
          <FiUpload />
          Choose image
        </Button>
        {(value || existingImage) && (
          <Button size="sm" variant="ghost" color="red.300" onClick={() => onChange?.(null)}>
            <FiTrash2 />
            Remove
          </Button>
        )}
      </HStack>
    </Stack>
  );
}
