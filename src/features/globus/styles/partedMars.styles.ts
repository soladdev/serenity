import styled from 'styled-components';

type ContentWrapperType = {
  height: string;
};

const PartedMarsMainWrapper = styled.div`
  position: relative;
`;

const PartedMarsViewWrapper = styled.div<ContentWrapperType>`
  // Placed to avoid issues with styles overrides here
  height: ${(props) => props.height} !important;
  position: absolute;
`;

const MintButton = styled.button`
  background-color: 'red';
  border: 1px solid blue;
`;

const CloseIcon = styled.div`
  width: 24px;
  height: 24px;
  background-color: #2d3748;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    transform 0.3s ease;

  &:hover {
    background-color: #5750f1; // Change background color on hover
    transform: scale(1.1); // Slight zoom effect
  }
`;

const ModalHeader = styled.h2`
  font-size: 25px;
  color: white;
  text-align: center;
  margin-top: 10px;
`;

const ModalHeaderDescription = styled.span`
  text-align: center;
  color: #a0aec0;
  width: 100%;
`;

const ModalButtonGroup = styled.div`
  margin-top: 15px;
  display: flex;
  flex-wrap: wrap;
  gap: 20px; // Optional: Add space between buttons
`;

const ModalCancelButton = styled.button`
  flex: 1;
  border: 1px solid #4a5568;
  border-radius: 5px;
  background: #718096;
  color: white;
  padding: 5px 10px;
  text-align: center;
  cursor: pointer; // Adds a pointer cursor on hover
  transition: all 0.3s ease; // Smooth transition for hover effects

  &:hover {
    background: #4a5568; // Darker background on hover
    border-color: #4a5568a0; // Change border color on hover
    color: #e2e8f0; // Change text color on hover
    transform: scale(1.05); // Slight zoom effect on hover
  }
`;

const ModalMintButton = styled.button`
  flex: 1; // Make each button take up equal space
  border: 1px solid #5750f1c0;
  border-radius: 5px;
  background: #5750f1;
  color: white;
  padding: 5px 10px 5px 10px; // Optional: Add padding for button content
  text-align: center; // Center-align text
  cursor: pointer; // Adds a pointer cursor on hover
  transition: all 0.3s ease;

  &:hover {
    background: #5750f1b0; // Darker background on hover
    border-color: #5750f190; // Change border color on hover
    color: #e2e8f0; // Change text color on hover
    transform: scale(1.05); // Slight zoom effect on hover
  }
`;

const ModalMintingButton = styled.button`
  flex: 1; // Make each button take up equal space
  border: 1px solid #5750f180;
  border-radius: 5px;
  background: #292669;
  color: white;
  padding: 5px 10px 5px 10px; // Optional: Add padding for button content
  text-align: center;
`;

const ModalOverviewWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: white;
  font-size: 20px;
`;

const ModalOverviewHeader = styled.h2`
  width: 100%;
  font-size: 15px;
  color: white;
  margin: 10px 0 10px 0;
`;

const ModalOverviewItem = styled.div`
  width: 100%;
  font-size: 12px;
  display: flex;
  flex-wrap: wrap;
  padding: 3px 0 3px 0;
`;

const ModalOverviewSubItem = styled.span`
  flex: 1;
`;

const ModalOverviewImageWrapper = styled.div`
  flex: 1;
`;

const ModalOverviewContentWrapper = styled.div`
  flex: 1;
`;

const ModalSummaryWrapper = styled.div`
  display: flex;
  flex-direction: column;
  color: white;
  margin-top: 20px;
`;

const ModalSolscanLink = styled.a`
  display: inline-block;
  margin-top: 15px;
  color: dodgerblue;
`;

export {
  PartedMarsMainWrapper,
  PartedMarsViewWrapper,
  MintButton,
  CloseIcon,
  ModalHeader,
  ModalHeaderDescription,
  ModalButtonGroup,
  ModalCancelButton,
  ModalMintButton,
  ModalMintingButton,
  ModalOverviewItem,
  ModalOverviewWrapper,
  ModalOverviewImageWrapper,
  ModalOverviewContentWrapper,
  ModalOverviewHeader,
  ModalOverviewSubItem,
  ModalSummaryWrapper,
  ModalSolscanLink
};
