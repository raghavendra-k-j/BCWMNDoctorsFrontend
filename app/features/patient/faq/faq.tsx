import { HelpCircle } from "lucide-react";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/ui/components/accordion/accordion";

import faqData from "./faq.json";

const FAQ = () => {
  return (
    <div className="h-full w-full bg-white flex flex-col">
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb title="Frequently Asked Questions" icon={HelpCircle} />
        </AdminTitleGroup>
      </AdminPageHeaderBar>

      <div className="flex-1 mx-auto p-6 overflow-y-auto w-full">
        <Accordion type="single" collapsible className="space-y-3">
          {faqData.map((faq, index) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              className="bg-card border border-border rounded-lg faq-card-shadow"
            >
              {/* QUESTION BAR (always light purple) */}
              <AccordionTrigger className="px-6 py-4 bg-primary-50 rounded-lg">
                <span className="text-left font-medium text-foreground">
                  {index + 1}. {faq.question}
                </span>
              </AccordionTrigger>

              {/* ANSWER */}
              <AccordionContent className="px-6 pb-4 text-muted-foreground leading-relaxed">
                {faq.answer.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default FAQ;
