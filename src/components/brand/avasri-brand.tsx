import Image from "next/image";
import { Box, Stack, Typography } from "@mui/material";

interface AvasriBrandProps {
  readonly size?: number;
  readonly light?: boolean;
  readonly showTagline?: boolean;
}

/** Official Avasri house-and-leaf mark with the product wordmark. */
export default function AvasriBrand({
  size = 42,
  light = false,
  showTagline = true,
}: AvasriBrandProps) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ minWidth: 0, alignItems: "center" }}>
      <Image
        src={light ? "/avasri-mark-light.svg" : "/avasri-mark.svg"}
        alt=""
        width={size}
        height={size}
        priority
        aria-hidden="true"
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          component="span"
          sx={{
            display: "block",
            color: light ? "#FFFFFF" : "primary.main",
            fontSize: size >= 48 ? 25 : 21,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.045em",
          }}
        >
          Avasri
        </Typography>
        {showTagline && (
          <Typography
            component="span"
            sx={{
              display: "block",
              mt: 0.35,
              color: light ? "rgba(255,255,255,0.78)" : "text.secondary",
              fontSize: 10.5,
              lineHeight: 1.2,
              letterSpacing: "0.01em",
            }}
          >
            From land to living.
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
