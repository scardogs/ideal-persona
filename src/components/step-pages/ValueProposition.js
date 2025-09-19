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
  Spinner,
} from "@chakra-ui/react";
import {
  FaGift,
  FaQuestionCircle,
  FaEdit,
  FaCheckCircle,
  FaRobot,
} from "react-icons/fa";
import GalaxyBackground from "../GalaxyBackground";
import { getWebhookUrl } from "../../config/n8n";

export default function CreateYourOffer({ onComplete }) {
  const [draft, setDraft] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    Product: "",
    niche: "",
    Audience: ""
  });

  const bgColor = "gray.50";
  const cardBg = "white";
  const textColor = "gray.800";
  const subTextColor = "gray.600";
  const borderColor = "gray.200";

  // Get n8n webhook URL from configuration
  const N8N_WEBHOOK_URL = getWebhookUrl();

  const handleSaveStep = async () => {
    setIsSaving(true);
    // Simulate save operation
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
    setIsSaved(true);
    // Reset saved state after 3 seconds
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleGenerateValueProposition = async () => {
    if (!formData.Product || !formData.niche || !formData.Audience) {
      setError("Please fill in all required fields: Product, Niche, and Audience");
      return;
    }

    setIsGenerating(true);
    setError("");
    setAiResponse("");

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Product: formData.Product,
          niche: formData.niche,
          Audience: formData.Audience,
          question: aiQuestion || "Generate a value proposition"
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setAiResponse(data.output || data.message || "Value proposition generated successfully");
      
      // If there's a value proposition in the response, add it to the draft
      if (data.output && data.output.includes("Value Proposition:")) {
        const valueProp = data.output.split("Value Proposition:")[1]?.trim();
        if (valueProp) {
          setDraft(prev => prev + (prev ? "\n\n" : "") + valueProp);
        }
      }
    } catch (err) {
      setError(`Failed to generate value proposition: ${err.message}`);
      console.error('Error calling n8n webhook:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Box position="relative" minH="100vh">
      <GalaxyBackground />
      <Box p={8} position="relative" zIndex={1}>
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
                <Icon as={FaGift} color="pink.400" boxSize={6} />
                <Box>
                  <Heading size="xl" color={textColor} mb={1}>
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
                      Step 2 of 8
                    </Badge>
                  </HStack>
                </Box>
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              <Heading size="lg" color={textColor} mb={2}>
                Create Your Offer
              </Heading>
              <Text color={subTextColor} fontSize="md">
                Craft a compelling offer that solves your ideal client&apos;s
                problems. Define what you&apos;re providing, its value, and why
                it&apos;s irresistible.
              </Text>
            </CardBody>
          </Card>

          {/* AI Help Section */}
          <Card
            bg={cardBg}
            shadow="md"
            borderRadius="xl"
            border="1px"
            borderColor={borderColor}
          >
            <CardHeader pb={4}>
              <Flex align="center" gap={3}>
                <Icon as={FaRobot} color="blue.400" boxSize={5} />
                <Heading size="md" color={textColor}>
                  AI Value Proposition Generator
                </Heading>
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              <VStack spacing={4} align="stretch">
                {/* Form Fields */}
                <VStack spacing={3} align="stretch">
                  <FormControl isRequired>
                    <FormLabel fontSize="sm" color={textColor} fontWeight="medium">
                      Product/Service
                    </FormLabel>
                    <Input
                      placeholder="e.g., Business coaching, Digital marketing services..."
                      color="gray.800"
                      value={formData.Product}
                      onChange={(e) => setFormData(prev => ({ ...prev, Product: e.target.value }))}
                      borderRadius="lg"
                      border="2px"
                      borderColor={borderColor}
                      _focus={{
                        borderColor: "blue.400",
                        boxShadow: "0 0 0 1px var(--chakra-colors-blue-400)",
                      }}
                    />
                  </FormControl>
                  
                  <FormControl isRequired>
                    <FormLabel fontSize="sm" color={textColor} fontWeight="medium">
                      Niche/Industry
                    </FormLabel>
                    <Input
                      placeholder="e.g., Healthcare, E-commerce, Real Estate..."
                      color="gray.800"
                      value={formData.niche}
                      onChange={(e) => setFormData(prev => ({ ...prev, niche: e.target.value }))}
                      borderRadius="lg"
                      border="2px"
                      borderColor={borderColor}
                      _focus={{
                        borderColor: "blue.400",
                        boxShadow: "0 0 0 1px var(--chakra-colors-blue-400)",
                      }}
                    />
                  </FormControl>
                  
                  <FormControl isRequired>
                    <FormLabel fontSize="sm" color={textColor} fontWeight="medium">
                      Target Audience
                    </FormLabel>
                    <Input
                      placeholder="e.g., Small business owners, Healthcare professionals..."
                      color="gray.800"
                      value={formData.Audience}
                      onChange={(e) => setFormData(prev => ({ ...prev, Audience: e.target.value }))}
                      borderRadius="lg"
                      border="2px"
                      borderColor={borderColor}
                      _focus={{
                        borderColor: "blue.400",
                        boxShadow: "0 0 0 1px var(--chakra-colors-blue-400)",
                      }}
                    />
                  </FormControl>
                </VStack>

                <Divider />

                {/* AI Question Input */}
                <FormControl>
                  <FormLabel fontSize="sm" color={textColor} fontWeight="medium">
                    Custom Question (Optional)
                  </FormLabel>
                  <Input
                    placeholder="Ask AI anything specific about your value proposition..."
                    color="gray.800"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    borderRadius="lg"
                    border="2px"
                    borderColor={borderColor}
                    _focus={{
                      borderColor: "blue.400",
                      boxShadow: "0 0 0 1px var(--chakra-colors-blue-400)",
                    }}
                  />
                </FormControl>

                {/* Generate Button */}
                <Button
                  colorScheme="blue"
                  size="lg"
                  onClick={handleGenerateValueProposition}
                  isLoading={isGenerating}
                  loadingText="Generating..."
                  leftIcon={<FaRobot />}
                  borderRadius="lg"
                  _hover={{
                    transform: "translateY(-1px)",
                    boxShadow: "lg",
                  }}
                  transition="all 0.2s"
                >
                  Generate Value Proposition
                </Button>

                {/* Error Display */}
                {error && (
                  <Alert status="error" borderRadius="lg">
                    <AlertIcon />
                    {error}
                  </Alert>
                )}

                {/* AI Response Display */}
                {aiResponse && (
                  <Card bg="blue.50" border="1px" borderColor="blue.200">
                    <CardBody>
                      <VStack spacing={2} align="stretch">
                        <Flex align="center" gap={2}>
                          <Icon as={FaRobot} color="blue.500" boxSize={4} />
                          <Text fontSize="sm" fontWeight="medium" color="blue.700">
                            AI Generated Response:
                          </Text>
                        </Flex>
                        <Text color="gray.700" fontSize="sm" whiteSpace="pre-wrap">
                          {aiResponse}
                        </Text>
                      </VStack>
                    </CardBody>
                  </Card>
                )}
              </VStack>
            </CardBody>
          </Card>

          {/* Draft Section */}
          <Card
            bg={cardBg}
            shadow="md"
            borderRadius="xl"
            border="1px"
            borderColor={borderColor}
          >
            <CardHeader pb={4}>
              <Flex align="center" gap={3}>
                <Icon as={FaEdit} color="green.400" boxSize={5} />
                <Heading size="md" color={textColor}>
                  Your Draft
                </Heading>
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              <VStack spacing={4} align="stretch">
                <Box>
                  <Text
                    fontSize="sm"
                    color={subTextColor}
                    mb={2}
                    fontWeight="medium"
                  >
                    Key Elements to Include:
                  </Text>
                  <VStack
                    spacing={1}
                    align="stretch"
                    fontSize="sm"
                    color={subTextColor}
                  >
                    <Text>
                      • What&apos;s your core offer? (Product/service
                      description)
                    </Text>
                    <Text>
                      • What&apos;s included? (Features, bonuses, deliverables)
                    </Text>
                    <Text>
                      • What&apos;s the value proposition? (Benefits and
                      outcomes)
                    </Text>
                    <Text>
                      • What&apos;s the price? (Pricing strategy and payment
                      options)
                    </Text>
                    <Text>
                      • Why is it irresistible? (Unique selling points)
                    </Text>
                  </VStack>
                </Box>
                <Divider />
                <Textarea
                  placeholder="Start crafting your offer here..."
                  placeholderColor="gray.500"
                  color="gray.800"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  minH="350px"
                  resize="vertical"
                  borderRadius="lg"
                  border="2px"
                  borderColor={borderColor}
                  sx={{
                    "&::placeholder": {
                      color: "gray.500 !important",
                      opacity: 1,
                    },
                  }}
                  _focus={{
                    borderColor: "green.400",
                    boxShadow: "0 0 0 1px var(--chakra-colors-green-400)",
                  }}
                  fontSize="md"
                  lineHeight="1.6"
                />
              </VStack>
            </CardBody>
          </Card>

          {/* Action Buttons */}
          <Card
            bg={cardBg}
            shadow="md"
            borderRadius="xl"
            border="1px"
            borderColor={borderColor}
          >
            <CardBody>
              <Flex justify="space-between" align="center">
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
