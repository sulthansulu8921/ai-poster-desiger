import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sparkles,
  Upload,
  Download,
  Image as ImageIcon,
  Wand2,
  Grid3X3,
  LayoutTemplate,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const imageSizes = [
  { value: "instagram-post", label: "Instagram Post", dimensions: "1080x1080" },
  { value: "instagram-story", label: "Instagram Story", dimensions: "1080x1920" },
  { value: "facebook-post", label: "Facebook Post", dimensions: "1200x630" },
  { value: "twitter-post", label: "Twitter/X Post", dimensions: "1600x900" },
  { value: "poster-a4", label: "Poster (A4)", dimensions: "2480x3508" },
  { value: "banner", label: "Web Banner", dimensions: "1920x600" },
  { value: "youtube-thumbnail", label: "YouTube Thumbnail", dimensions: "1280x720" },
];

const logoPositions = [
  { value: "top-left", label: "Top Left" },
  { value: "top-right", label: "Top Right" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "bottom-right", label: "Bottom Right" },
  { value: "center", label: "Center" },
  { value: "auto", label: "Auto (Smart Placement)" },
];

const promptTemplates = [
  { category: "Gym & Fitness", prompt: "Create a high-impact modern gym poster, dark background, bold typography, dramatic lighting, fitness motivation style" },
  { category: "Restaurant", prompt: "Design an elegant restaurant promotional poster, warm colors, appetizing food photography style, premium dining atmosphere" },
  { category: "Tech Startup", prompt: "Create a sleek tech startup banner, futuristic gradient, minimal geometric shapes, innovation theme" },
  { category: "Fashion", prompt: "Design a luxury fashion brand poster, high contrast, editorial style, sophisticated typography" },
  { category: "Event", prompt: "Create an exciting event poster, vibrant colors, dynamic composition, energetic mood" },
  { category: "Real Estate", prompt: "Design a premium real estate listing banner, professional photography style, trust-building aesthetic" },
];

export default function Generator() {
  const [prompt, setPrompt] = useState("");
  const [imageSize, setImageSize] = useState("instagram-post");
  const [logoPosition, setLogoPosition] = useState("bottom-right");
  const [brandColor, setBrandColor] = useState("#00d4ff");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);
    setEnhancedPrompt(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("generate-poster", {
        body: {
          prompt: prompt.trim(),
          size: imageSize,
          brandColor,
          logoPosition,
        },
      });

      if (fnError) {
        throw new Error(fnError.message || "Failed to generate image");
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      if (data?.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setEnhancedPrompt(data.enhancedPrompt || null);
        toast({
          title: "Design Generated!",
          description: "Your AI poster has been created successfully.",
        });
      } else {
        throw new Error("No image was generated");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast({
        title: "Generation Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (format: "png" | "jpg" | "pdf") => {
    if (!generatedImage) return;

    try {
      // For base64 images
      if (generatedImage.startsWith("data:image")) {
        const link = document.createElement("a");
        link.href = generatedImage;
        link.download = `poster-${Date.now()}.${format === "pdf" ? "png" : format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast({
          title: "Download Started",
          description: `Your design is being downloaded as ${format.toUpperCase()}.`,
        });
      } else {
        // For URL images, fetch and convert
        const response = await fetch(generatedImage);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `poster-${Date.now()}.${format === "pdf" ? "png" : format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Download Started",
          description: `Your design is being downloaded as ${format.toUpperCase()}.`,
        });
      }
    } catch (err) {
      toast({
        title: "Download Failed",
        description: "Could not download the image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const applyTemplate = (templatePrompt: string) => {
    setPrompt(templatePrompt);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Create Your <span className="gradient-text">AI Design</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Describe what you want, customize your settings, and let AI create stunning designs for you.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
            {/* Left Panel - Controls */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              {/* Prompt Input */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Wand2 className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Your Prompt</h2>
                </div>
                <Textarea
                  placeholder="Describe your poster... e.g., 'Create a modern fitness poster with dark theme and bold typography'"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-[120px] bg-muted/50 border-border resize-none mb-4"
                />
                
                {/* Quick Templates */}
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Quick Templates:</Label>
                  <div className="flex flex-wrap gap-2">
                    {promptTemplates.map((template, i) => (
                      <button
                        key={i}
                        onClick={() => applyTemplate(template.prompt)}
                        className="px-3 py-1.5 text-xs rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {template.category}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Image Settings */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <LayoutTemplate className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Image Settings</h2>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Image Size</Label>
                    <Select value={imageSize} onValueChange={setImageSize}>
                      <SelectTrigger className="bg-muted/50 border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {imageSizes.map((size) => (
                          <SelectItem key={size.value} value={size.value}>
                            <span>{size.label}</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              ({size.dimensions})
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Brand Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={brandColor}
                        onChange={(e) => setBrandColor(e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer bg-muted/50 border-border"
                      />
                      <Input
                        type="text"
                        value={brandColor}
                        onChange={(e) => setBrandColor(e.target.value)}
                        className="flex-1 bg-muted/50 border-border uppercase"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Logo Upload */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ImageIcon className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Logo Integration</h2>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Upload Logo</Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="relative flex flex-col items-center justify-center h-24 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors bg-muted/30"
                    >
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="max-h-20 max-w-full object-contain"
                        />
                      ) : (
                        <>
                          <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                          <span className="text-xs text-muted-foreground">
                            PNG or JPG
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Logo Position</Label>
                    <Select value={logoPosition} onValueChange={setLogoPosition}>
                      <SelectTrigger className="bg-muted/50 border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {logoPositions.map((pos) => (
                          <SelectItem key={pos.value} value={pos.value}>
                            {pos.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20"
                >
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                  <p className="text-sm text-destructive">{error}</p>
                </motion.div>
              )}

              {/* Generate Button */}
              <Button
                variant="hero"
                size="xl"
                className="w-full"
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Design
                  </>
                )}
              </Button>
            </motion.div>

            {/* Right Panel - Preview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="glass rounded-2xl p-6 h-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Grid3X3 className="w-5 h-5 text-primary" />
                    <h2 className="font-display font-semibold text-lg">Preview</h2>
                  </div>
                  {generatedImage && (
                    <Button variant="outline" size="sm" onClick={() => handleDownload("png")}>
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                  )}
                </div>

                <div className="aspect-square rounded-xl bg-muted/30 border border-border flex items-center justify-center overflow-hidden">
                  {isGenerating ? (
                    <div className="text-center">
                      <div className="relative">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                        <div className="absolute inset-0 blur-xl bg-primary/30" />
                      </div>
                      <p className="text-muted-foreground">Creating your masterpiece...</p>
                      <p className="text-xs text-muted-foreground mt-2">This may take 10-30 seconds</p>
                    </div>
                  ) : generatedImage ? (
                    <img
                      src={generatedImage}
                      alt="Generated design"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <div className="w-16 h-16 rounded-2xl bg-muted/50 mx-auto mb-4 flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <p className="text-muted-foreground mb-2">Your design will appear here</p>
                      <p className="text-xs text-muted-foreground">
                        Enter a prompt and click Generate
                      </p>
                    </div>
                  )}
                </div>

                {/* Enhanced Prompt Display */}
                {enhancedPrompt && (
                  <div className="mt-4 p-3 rounded-lg bg-muted/30 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">AI-Enhanced Prompt:</p>
                    <p className="text-xs text-foreground/80 line-clamp-3">{enhancedPrompt}</p>
                  </div>
                )}

                {/* Export Options */}
                {generatedImage && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs"
                      onClick={() => handleDownload("png")}
                    >
                      PNG
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs"
                      onClick={() => handleDownload("jpg")}
                    >
                      JPG
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs"
                      onClick={() => handleDownload("pdf")}
                    >
                      PDF
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
