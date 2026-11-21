import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";

interface AdminPageHeadingProps {
  readonly title: string;
  readonly description: string;
  readonly action?: ReactNode;
}

export default function AdminPageHeading({ title, description, action }: AdminPageHeadingProps) {
  return (
    <Box
      component="header"
      sx={{
        mb: 3,
        display: "flex",
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: 2,
        flexDirection: { xs: "column", sm: "row" },
      }}
    >
      <Stack sx={{ gap: 0.75 }}>
        <Typography component="h1" variant="h1">{title}</Typography>
        <Typography color="text.secondary">{description}</Typography>
      </Stack>
      {action}
    </Box>
  );
}
