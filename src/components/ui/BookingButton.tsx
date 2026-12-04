"use client";

import ArrowButton from "@/components/ui/ArrowButton";
import { useBooking } from "@/context/BookingContext";

interface BookingButtonProps {
  label: string;
  bgColor?: string;
  textColor?: string;
  circleColor?: string;
  arrowColor?: string;
  className?: string;
}

export default function BookingButton({
  label,
  bgColor,
  textColor,
  circleColor,
  arrowColor,
  className,
}: BookingButtonProps) {
  const { openBooking } = useBooking();

  return (
    <ArrowButton
      label={label}
      onClick={openBooking}
      bgColor={bgColor}
      textColor={textColor}
      circleColor={circleColor}
      arrowColor={arrowColor}
      className={className}
    />
  );
}
