import { motion } from "framer-motion";
import { PenLine, Sparkles, Download } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: PenLine,
    title: "Describe Your Vision",
    description: "Type a simple prompt describing what you want. Our AI understands natural language.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "AI Creates Magic",
    description: "Our AI enhances your prompt and generates stunning, professional designs in seconds.",
    color: "text-secondary",
    bgColor: "bg-secondary/10",
  },
  {
    number: "03",
    icon: Download,
    title: "Download & Use",
    description: "Export in your preferred format and use it anywhere — social media, print, web.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 via-transparent to-transparent" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            How It Works
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
            Three Simple Steps to{" "}
            <span className="gradient-text-secondary">Amazing Designs</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            No design skills needed. Just describe what you want and let our AI do the heavy lifting.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="relative"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-[39px] top-20 w-0.5 h-20 bg-gradient-to-b from-border to-transparent hidden md:block" />
              )}
              
              <div className="flex gap-6 mb-8 md:mb-16">
                {/* Number & Icon */}
                <div className="flex-shrink-0">
                  <div className={`w-20 h-20 rounded-2xl ${step.bgColor} flex items-center justify-center relative`}>
                    <span className={`absolute -top-2 -right-2 text-xs font-display font-bold ${step.color}`}>
                      {step.number}
                    </span>
                    <step.icon className={`w-8 h-8 ${step.color}`} />
                  </div>
                </div>
                
                {/* Content */}
                <div className="flex-1 pt-2">
                  <h3 className="font-display text-xl md:text-2xl font-semibold mb-2">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
