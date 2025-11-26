import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Typography,
  Box,
} from '@mui/material';

const ProductSpecifications = ({ specifications = [] }) => {
  if (!specifications || specifications.length === 0) {
    return (
      <Box sx={{ py: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No specifications available
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableBody>
          {specifications.map((spec, index) => (
            <TableRow
              key={spec.id || index}
              sx={{
                '&:nth-of-type(odd)': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <TableCell
                component="th"
                scope="row"
                sx={{
                  fontWeight: 600,
                  width: '40%',
                  borderRight: 1,
                  borderColor: 'divider',
                }}
              >
                {spec.key}
              </TableCell>
              <TableCell>{spec.value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ProductSpecifications;
