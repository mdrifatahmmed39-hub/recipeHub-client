import Swal from "sweetalert2";

export const showToast = (title, icon = "success", timer = 2500) => {
  Swal.fire({
    title,
    icon,
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer,
    timerProgressBar: true,
  });
};

export const showConfirm = async (title, text = "", icon = "warning") => {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#94a3b8",
    confirmButtonText: "Yes, confirm",
    cancelButtonText: "Cancel",
    borderRadius: "1.5rem",
  });
  return result.isConfirmed;
};

export const showBlocked = () => {
  Swal.fire({
    title: "Account Blocked",
    text: "Your account has been blocked. Please contact support.",
    icon: "error",
    confirmButtonColor: "#1a1a2e",
  });
};
