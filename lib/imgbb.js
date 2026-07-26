export const uploadToImgbb = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY || "your_imgbb_key"}`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  return data?.data?.url || "";
};
