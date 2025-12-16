import { HelpCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";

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
  const [search, setSearch] = useState("");

  const filteredFaqs = useMemo(() => {
    return faqData.filter((faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <div className="h-full w-full bg-white flex flex-col">
      {/* HEADER */}
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="Frequently Asked Questions"
            icon={HelpCircle}
          />
        </AdminTitleGroup>
      </AdminPageHeaderBar>

      {/* SEARCH BAR (FIXED) */}
      <div className="px-6 pt-6 bg-white z-10">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>
      </div>

      {/* SCROLLABLE FAQ LIST */}
      <div className="flex-1 px-6 pb-6 overflow-y-auto">
        {filteredFaqs.length === 0 ? (
          <p className="text-muted-foreground mt-4">
            No questions found matching your search.
          </p>
        ) : (
          <Accordion type="single" collapsible className="space-y-3 mt-4">
            {filteredFaqs.map((faq, index) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="bg-card border border-border rounded-lg faq-card-shadow"
              >
                <AccordionTrigger className="px-6 py-4 bg-primary-50 rounded-lg">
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
        )}
      </div>
    </div>
  );
};

export default FAQ;
