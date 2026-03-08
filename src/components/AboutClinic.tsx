import { motion } from "framer-motion";
import { Stethoscope, Leaf, Heart } from "lucide-react";

const AboutClinic = () => {
  return (
    <section id="about-clinic" className="py-20 md:py-28 bg-card" dir="rtl">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground mb-4">
            מהי רפואה אינטגרטיבית?
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            רפואה אינטגרטיבית משלבת את המיטב של הרפואה המערבית המודרנית עם שיטות ריפוי
            הוליסטיות מוכחות. הגישה רואה את האדם כמכלול — גוף, נפש ורוח — ומתאימה את
            הטיפול לצרכים הייחודיים של כל מטופל.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <Stethoscope className="w-8 h-8 text-primary" />,
              title: "מומחיות קלינית",
              description:
                "ניסיון רב שנים כאחות מומחית, עם ידע רפואי מעמיק שמאפשר ליווי מקצועי ובטוח לכל תהליך.",
            },
            {
              icon: <Leaf className="w-8 h-8 text-secondary" />,
              title: "ריפוי הוליסטי",
              description:
                "שילוב של טכניקות ריפוי עתיקות ומודרניות — מסאונד הילינג ועד NLP — לטיפול בשורש ולא רק בתסמין.",
            },
            {
              icon: <Heart className="w-8 h-8 text-primary" />,
              title: "מרחב אישי ובטוח",
              description:
                "כל טיפול מותאם אישית ומתקיים במרחב חם ומכיל, שבו תוכלו להתחבר לעצמכם ולהתחיל להחלים.",
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              className="text-center p-8 rounded-2xl bg-background border border-border hover:shadow-lg transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent mb-5">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutClinic;
