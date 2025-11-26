import {
  Box,
  Typography,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  Button,
  Chip,
} from '@mui/material';
import { Add } from '@mui/icons-material';

const AddressList = ({
  addresses = [],
  selectedAddressId,
  onSelectAddress,
  onAddNew,
}) => {
  if (addresses.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary" gutterBottom>
          No saved addresses
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Add />}
          onClick={onAddNew}
        >
          Add New Address
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Saved Addresses</Typography>
        <Button
          size="small"
          startIcon={<Add />}
          onClick={onAddNew}
        >
          Add New
        </Button>
      </Box>

      <RadioGroup
        value={selectedAddressId || ''}
        onChange={(e) => onSelectAddress(Number(e.target.value))}
      >
        {addresses.map((address) => (
          <Paper
            key={address.id}
            sx={{
              p: 2,
              mb: 2,
              cursor: 'pointer',
              border: selectedAddressId === address.id ? 2 : 1,
              borderColor: selectedAddressId === address.id ? 'primary.main' : 'divider',
              '&:hover': {
                borderColor: 'primary.main',
              },
            }}
            onClick={() => onSelectAddress(address.id)}
          >
            <FormControlLabel
              value={address.id}
              control={<Radio />}
              label={
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <Typography fontWeight={600}>{address.fullName}</Typography>
                    {address.isDefault && (
                      <Chip label="Default" size="small" color="primary" />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {address.addressLine1}
                    {address.addressLine2 && `, ${address.addressLine2}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {address.city}, {address.state} {address.postalCode}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {address.country}
                  </Typography>
                  {address.phone && (
                    <Typography variant="body2" color="text.secondary">
                      Phone: {address.phone}
                    </Typography>
                  )}
                </Box>
              }
              sx={{ width: '100%', m: 0 }}
            />
          </Paper>
        ))}
      </RadioGroup>
    </Box>
  );
};

export default AddressList;
