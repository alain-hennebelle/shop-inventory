import { Stepper, Step, StepLabel, Box } from '@mui/material';

const steps = ['Shipping', 'Review', 'Confirmation'];

const CheckoutSteps = ({ activeStep = 0 }) => {
  return (
    <Box sx={{ mb: 4 }}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
};

export default CheckoutSteps;
