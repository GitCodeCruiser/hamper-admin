import { Typography, useTheme } from '@mui/material';

export const AircraftGroupHeading = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme();

  return (
    <Typography
      sx={{
        color: theme.palette.common.white,
        fontWeight: 600,
        fontSize: '14px',
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        mb: 0.5,
        mt: 1,
        pb: 1,
        borderBottom: `1px dashed ${theme.palette.customColors?.colorB2535F ?? '#ffffff1f'}`,
      }}
    >
      {children}
    </Typography>
  );
};
