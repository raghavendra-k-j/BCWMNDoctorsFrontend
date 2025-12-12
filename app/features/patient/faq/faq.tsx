import { HelpCircle } from "lucide-react";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/ui/components/accordion/accordion";

import faqData from "./faq.json";

const FAQ = () => {
  return (
    <div className="h-full w-full bg-white flex flex-col">
      {/* -------------------- APP BAR -------------------- */}
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb title="FAQ" icon={HelpCircle} />
        </AdminTitleGroup>
      </AdminPageHeaderBar>

      {/* -------------------- PAGE CONTENT (scrollable) -------------------- */}
      <div className="flex-1 mx-auto animate-fade-in p-6 overflow-y-auto w-full">
        <Accordion type="single" collapsible className="space-y-3">
          {faqData.map((faq, index) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              className="bg-card border border-border rounded-lg px-0 faq-card-shadow"
            >
              <AccordionTrigger className="px-6 py-4 hover:no-underline group">
                <span className="text-left font-medium text-foreground">
                  {index + 1}. {faq.question}
                </span>
              </AccordionTrigger>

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
