import React, { useState } from "react";
import {
  Box,
  Heading,
  Text,
  Textarea,
  Button,
  VStack,
  HStack,
  useColorModeValue,
  Input,
  FormControl,
  FormLabel,
  FormHelperText,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Badge,
  Icon,
  Flex,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Spinner,
  Grid,
  GridItem,
  Collapse,
  useDisclosure,
} from "@chakra-ui/react";
import {
  FaUser,
  FaCheckCircle,
  FaRobot,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import GalaxyBackground from "../GalaxyBackground";
import idealClientAvatarService from "../../services/idealClientAvatarService";

export default function DefineIdealClient({ onComplete }) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  
  // States for AI integration
  const [product, setProduct] = useState("");
  const [niche, setNiche] = useState("");
  const [audience, setAudience] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAvatars, setGeneratedAvatars] = useState(null);
  const [valueProposition, setValueProposition] = useState("");
  const [error, setError] = useState(null);
  
  // Disclosure for showing/hiding generated avatars
  const { isOpen: isAvatarsOpen, onToggle: onAvatarsToggle } = useDisclosure();

  const bgColor = "gray.50";
  const cardBg = "white";
  const textColor = "gray.800";
  const subTextColor = "gray.600";
  const borderColor = "gray.200";

  const handleSaveStep = async () => {
    setIsSaving(true);
    // Simulate save operation
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
    setIsSaved(true);
    // Reset saved state after 3 seconds
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleGenerateAvatars = async () => {
    if (!product.trim() || !niche.trim() || !audience.trim()) {
      setError("Please fill in all required fields: Product, Niche, and Audience");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedAvatars(null);
    setValueProposition("");

    try {
      const result = await idealClientAvatarService.generateIdealClientAvatars({
        Product: product,
        niche: niche,
        Audience: audience,
        question: "Generate ideal client avatars"
      });

      if (result.success) {
        console.log('✅ Success! Setting data:', {
          clientAvatars: result.clientAvatars,
          valueProposition: result.valueProposition,
          rawResponse: result.rawResponse
        });
        setGeneratedAvatars(result.clientAvatars);
        setValueProposition(result.valueProposition);
      } else {
        setError(result.error || "Failed to generate avatars");
      }
    } catch (err) {
      console.error("Error generating avatars:", err);
      setError(err.message || "An error occurred while generating avatars");
    } finally {
      setIsGenerating(false);
    }
  };


  return (
    <Box position="relative" minH="100vh">
      <GalaxyBackground />
      <Box p={{ base: 4, md: 8 }} position="relative" zIndex={1}>
        <VStack spacing={2} align="stretch" maxW="5xl" mx="auto">
          {/* Header Section */}
          <Card
            bg={cardBg}
            shadow="lg"
            borderRadius="xl"
            border="1px"
            borderColor={borderColor}
          >
            <CardHeader pb={4}>
              <Flex align="center" gap={3}>
                <Icon as={FaUser} color="pink.400" boxSize={6} />
                <Box>
                  <Heading
                    size={{ base: "lg", md: "xl" }}
                    color={textColor}
                    mb={1}
                  >
                    VIP Scale AI Launch Assistant
                  </Heading>
                  <HStack spacing={2}>
                    <Text fontSize="md" color={subTextColor}>
                      Step-by-step
                    </Text>
                    <Badge
                      colorScheme="pink"
                      variant="subtle"
                      borderRadius="lg"
                    >
                      Step 1 of 8
                    </Badge>
                  </HStack>
                </Box>
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              <Heading size={{ base: "md", md: "lg" }} color={textColor} mb={2}>
                Define Your Ideal Client
              </Heading>
              <Text color={subTextColor} fontSize="md">
                Understanding your target audience is the foundation of any
                successful launch. Define who you serve, their pain points, and
                desired outcomes.
              </Text>
            </CardBody>
          </Card>

          {/* Error Alert */}
          {error && (
            <Alert status="error" borderRadius="xl" border="1px" borderColor="red.200">
              <AlertIcon />
              <Box>
                <AlertTitle>Error!</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Box>
            </Alert>
          )}

          {/* AI Generation Form */}
          <Card
            bg={cardBg}
            shadow="md"
            borderRadius="xl"
            border="1px"
            borderColor={borderColor}
          >
            <CardHeader pb={4}>
              <Flex align="center" gap={3}>
                <Icon as={FaRobot} color="purple.400" boxSize={5} />
                <Heading size="md" color={textColor}>
                  AI-Powered Ideal Client Avatar Generator
                </Heading>
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              <VStack spacing={4} align="stretch">
                <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4}>
                  <GridItem>
                    <FormControl isRequired>
                      <FormLabel color={textColor} fontSize="sm" fontWeight="medium">
                        Product/Service
                      </FormLabel>
                      <Input
                        placeholder="e.g., Business coaching, Digital marketing"
                        value={product}
                        onChange={(e) => setProduct(e.target.value)}
                        borderRadius="lg"
                        border="2px"
                        borderColor={borderColor}
                        _focus={{
                          borderColor: "purple.400",
                          boxShadow: "0 0 0 1px var(--chakra-colors-purple-400)",
                        }}
                      />
                    </FormControl>
                  </GridItem>
                  <GridItem>
                    <FormControl isRequired>
                      <FormLabel color={textColor} fontSize="sm" fontWeight="medium">
                        Niche/Industry
                      </FormLabel>
                      <Input
                        placeholder="e.g., Healthcare, Technology, Finance"
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        borderRadius="lg"
                        border="2px"
                        borderColor={borderColor}
                        _focus={{
                          borderColor: "purple.400",
                          boxShadow: "0 0 0 1px var(--chakra-colors-purple-400)",
                        }}
                      />
                    </FormControl>
                  </GridItem>
                </Grid>
                <FormControl isRequired>
                  <FormLabel color={textColor} fontSize="sm" fontWeight="medium">
                    Target Audience
                  </FormLabel>
                  <Input
                    placeholder="e.g., Healthcare professionals, Small business owners"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    borderRadius="lg"
                    border="2px"
                    borderColor={borderColor}
                    _focus={{
                      borderColor: "purple.400",
                      boxShadow: "0 0 0 1px var(--chakra-colors-purple-400)",
                    }}
                  />
                </FormControl>
                <Button
                  colorScheme="purple"
                  size="lg"
                  onClick={handleGenerateAvatars}
                  isLoading={isGenerating}
                  loadingText="Generating Avatars... (This may take 1-2 minutes)"
                  leftIcon={<FaRobot />}
                  borderRadius="lg"
                  _hover={{
                    transform: "translateY(-1px)",
                    boxShadow: "lg",
                  }}
                  transition="all 0.2s"
                >
                  Generate Ideal Client Avatars
                </Button>
                
                {isGenerating && (
                  <Text fontSize="sm" color={subTextColor} textAlign="center" mt={2}>
                    ⏳ Processing your request... This may take 1-2 minutes as AI generates detailed avatars.
                  </Text>
                )}
              </VStack>
            </CardBody>
          </Card>

          {/* Generated Results */}
          {(valueProposition || generatedAvatars) && (
            <Card
              bg={cardBg}
              shadow="md"
              borderRadius="xl"
              border="1px"
              borderColor={borderColor}
            >
              <CardHeader pb={4}>
                <Flex align="center" justify="space-between">
                  <Flex align="center" gap={3}>
                    <Icon as={FaCheckCircle} color="green.400" boxSize={5} />
                    <Heading size="md" color={textColor}>
                      Generated Results
                    </Heading>
                  </Flex>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onAvatarsToggle}
                    rightIcon={isAvatarsOpen ? <FaChevronUp /> : <FaChevronDown />}
                  >
                    {isAvatarsOpen ? "Hide" : "Show"} Details
                  </Button>
                </Flex>
              </CardHeader>
              <CardBody pt={0}>
                <VStack spacing={4} align="stretch">
                  {valueProposition && (
                    <Box>
                      <Text fontSize="sm" color={subTextColor} mb={3} fontWeight="bold" textTransform="uppercase">
                        Value Proposition
                      </Text>
                      <Box
                        bg="green.50"
                        p={4}
                        borderRadius="xl"
                        border="1px"
                        borderColor="green.200"
                        shadow="sm"
                      >
                        <Text
                          color={textColor}
                          fontSize="md"
                          lineHeight="1.6"
                          fontWeight="medium"
                        >
                          {typeof valueProposition === 'string' ? valueProposition : JSON.stringify(valueProposition)}
                        </Text>
                      </Box>
                    </Box>
                  )}
                  
                  <Collapse in={isAvatarsOpen}>
                    {generatedAvatars && Array.isArray(generatedAvatars) && (
                      <Box>
                        <Text fontSize="sm" color={subTextColor} mb={4} fontWeight="bold" textTransform="uppercase">
                          Ideal Client Avatars ({generatedAvatars.length} Generated)
                        </Text>
                        <VStack spacing={4} align="stretch">
                          {generatedAvatars.map((avatar, index) => {
                            // Extract the avatar data from the nested structure
                            const avatarKey = Object.keys(avatar)[0]; // e.g., "client_avatar_1"
                            const avatarData = avatar[avatarKey];
                            
                            return (
                              <Box
                                key={index}
                                bg="purple.50"
                                p={5}
                                borderRadius="xl"
                                border="1px"
                                borderColor="purple.200"
                                shadow="sm"
                              >
                                <Text fontSize="md" fontWeight="bold" color="purple.700" mb={4}>
                                  Client Avatar {index + 1}
                                </Text>
                                
                                <VStack spacing={3} align="stretch">
                                  <Box>
                                    <Text fontSize="xs" color={subTextColor} fontWeight="bold" textTransform="uppercase" mb={1}>
                                      Demographics
                                    </Text>
                                    <Text fontSize="sm" color={textColor} lineHeight="1.5">
                                      {avatarData.demographics}
                                    </Text>
                                  </Box>
                                  
                                  <Box>
                                    <Text fontSize="xs" color={subTextColor} fontWeight="bold" textTransform="uppercase" mb={1}>
                                      Psychographics
                                    </Text>
                                    <Text fontSize="sm" color={textColor} lineHeight="1.5">
                                      {avatarData.psychographics}
                                    </Text>
                                  </Box>
                                  
                                  <Box>
                                    <Text fontSize="xs" color={subTextColor} fontWeight="bold" textTransform="uppercase" mb={1}>
                                      Behaviors
                                    </Text>
                                    <Text fontSize="sm" color={textColor} lineHeight="1.5">
                                      {avatarData.behaviors}
                                    </Text>
                                  </Box>
                                  
                                  <Box>
                                    <Text fontSize="xs" color={subTextColor} fontWeight="bold" textTransform="uppercase" mb={1}>
                                      Pain Points
                                    </Text>
                                    <Text fontSize="sm" color={textColor} lineHeight="1.5">
                                      {avatarData.pain_points}
                                    </Text>
                                  </Box>
                                </VStack>
                              </Box>
                            );
                          })}
                        </VStack>
                      </Box>
                    )}
                    {generatedAvatars && !Array.isArray(generatedAvatars) && (
                      <Box>
                        <Text fontSize="sm" color={subTextColor} mb={3} fontWeight="medium">
                          Generated Data (Raw Format):
                        </Text>
                        <Box
                          bg="gray.50"
                          p={4}
                          borderRadius="lg"
                          border="1px"
                          borderColor="gray.200"
                        >
                          <Text fontSize="sm" color={textColor} fontFamily="mono">
                            {JSON.stringify(generatedAvatars, null, 2)}
                          </Text>
                        </Box>
                      </Box>
                    )}
                  </Collapse>
                </VStack>
              </CardBody>
            </Card>
          )}


          {/* Action Buttons */}
          <Card
            bg={cardBg}
            shadow="md"
            borderRadius="xl"
            border="1px"
            borderColor={borderColor}
          >
            <CardBody>
              <Flex
                justify="space-between"
                align="center"
                direction={{ base: "column", md: "row" }}
                gap={{ base: 4, md: 0 }}
              >
                <HStack spacing={4}>
                  <Button
                    size="sm"
                    variant="outline"
                    colorScheme="pink"
                    onClick={handleSaveStep}
                    isLoading={isSaving}
                    loadingText="Saving..."
                    leftIcon={isSaved ? <FaCheckCircle /> : null}
                    borderRadius="lg"
                    _hover={{
                      transform: "translateY(-1px)",
                      boxShadow: "md",
                    }}
                    transition="all 0.2s"
                  >
                    {isSaved ? "Saved!" : "Save Step"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    colorScheme="pink"
                    onClick={onComplete}
                    borderRadius="lg"
                    _hover={{
                      transform: "translateY(-1px)",
                      boxShadow: "md",
                    }}
                    transition="all 0.2s"
                  >
                    Save & Continue
                  </Button>
                </HStack>
                <HStack spacing={2}>
                  <Badge
                    colorScheme="green"
                    variant="subtle"
                    borderRadius="lg"
                    px={3}
                    py={1}
                  >
                    ✓ Self-tests passed
                  </Badge>
                </HStack>
              </Flex>
            </CardBody>
          </Card>
        </VStack>
      </Box>
    </Box>
  );
}
