import { motion } from "framer-motion";
import { 
  Wand2, 
  Upload, 
  Palette, 
  Download, 
  Layers, 
  Zap,
  ImagePlus,
  Layout
} from "lucide-react";

const features = [
  {
    icon: Wand2,
    title: "AI Prompt Engine",
    description: "Our AI enhances your prompts to create stunning, professional-quality designs automatically.",
    gradient: "from-primary to-accent",
  },
  {
    icon: Upload,
    title: "Logo Integration",
    description: "Upload your brand logo and let AI place it perfectly on your designs.",
    gradient: "from-secondary to-accent",
  },
  {
    icon: Layout,
    title: "Multiple Formats",
    description: "Create for Instagram, posters, banners, stories, and more with preset dimensions.",
    gradient: "from-accent to-primary",
  },
  {
    icon: Palette,
    title: "Brand Colors",
    description: "Set your brand colors and maintain consistency across all your creatives.",
    gradient: "from-primary to-secondary",
  },
  {
    icon: Download,
    title: "HD Export",
    description: "Download in PNG, JPG, or print-ready PDF format at the highest quality.",
    gradient: "from-secondary to-primary",
  },
  {
    icon: Layers,
    title: "Design History",
    description: "Access all your previous designs and re-edit them anytime.",
    gradient: "from-accent to-secondary",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Features
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
            Everything You Need to{" "}
            <span className="gradient-text">Create</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Powerful AI tools combined with intuitive design features make creating 
            professional graphics easier than ever.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="group glass p-6 rounded-2xl cursor-pointer transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} p-0.5 mb-4`}>
                <div className="w-full h-full bg-card rounded-xl flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
              </div>
              <h3 className="font-display text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
