"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import AccessibleTabs from "@/components/admin/AccessibleTabs";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";
import LucideIconPicker from "@/components/admin/LucideIconPicker";
import MediaPickerField from "@/components/admin/MediaPickerField";

const field = (name, label, max, options = {}) => ({
  name,
  label,
  max,
  ...options,
});

function updatePath(value, path, nextValue) {
  const [key, ...rest] = path;
  if (!rest.length) return { ...value, [key]: nextValue };
  return {
    ...value,
    [key]: updatePath(value[key], rest, nextValue),
  };
}

function createId() {
  return globalThis.crypto.randomUUID();
}

function EditorField({ field: definition, value, id, onChange }) {
  if (definition.type === "icon") {
    return <LucideIconPicker value={value} onChange={onChange} />;
  }
  if (definition.type === "image") {
    return (
      <MediaPickerField
        id={id}
        label={definition.label}
        value={value}
        onChange={onChange}
        maxLength={definition.max}
        optional={definition.optional}
      />
    );
  }
  if (definition.type === "toggle") {
    return (
      <label className="flex items-center gap-3 rounded-control border border-line bg-page p-3 text-sm font-medium text-ink">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 accent-[var(--brand)]"
        />
        {definition.label}
      </label>
    );
  }
  if (definition.type === "select") {
    return (
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {definition.label}
        </label>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="mt-2 w-full rounded-control border border-line bg-page px-4 py-3 text-sm text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
        >
          {definition.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <Field
      id={id}
      label={definition.label}
      value={value}
      onChange={onChange}
      maxLength={definition.max}
      multiline={definition.type === "textarea"}
      rows={definition.rows ?? 3}
      required={!definition.optional}
      help={definition.help}
      placeholder={definition.placeholder}
      type={definition.type === "url" ? "url" : "text"}
    />
  );
}

function SectionFields({ value, path, fields, onChange }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {fields.map((definition) => (
        <div
          key={definition.name}
          className={definition.type === "textarea" || definition.type === "image" ? "md:col-span-2" : ""}
        >
          <EditorField
            field={definition}
            id={`${path.join("-")}-${definition.name}`}
            value={value[definition.name]}
            onChange={(nextValue) => onChange(definition.name, nextValue)}
          />
        </div>
      ))}
    </div>
  );
}

function StringListEditor({ title, items, onChange, idPrefix }) {
  const values = Array.isArray(items) ? items : [];
  return (
    <div className="mt-4 rounded-control border border-line bg-panel-raised p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold">{title}</h4>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onChange([...values, ""])}
        >
          <Plus size={14} aria-hidden="true" />
          Add line
        </Button>
      </div>
      <div className="space-y-3">
        {values.map((item, index) => (
          <div key={index} className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <Field
                id={`${idPrefix}-${index}`}
                label={`Line ${index + 1}`}
                value={item}
                onChange={(nextValue) =>
                  onChange(values.map((value, itemIndex) => (itemIndex === index ? nextValue : value)))
                }
                maxLength={180}
                required
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`Remove line ${index + 1}`}
              onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
            >
              <Trash2 size={15} aria-hidden="true" />
            </Button>
          </div>
        ))}
        {!values.length ? (
          <p className="text-xs text-muted">No lines added yet.</p>
        ) : null}
      </div>
    </div>
  );
}

function ItemCollection({
  title,
  items,
  fields,
  newItem,
  onChange,
  renderNested,
  primaryField,
}) {
  const values = Array.isArray(items) ? items : [];

  function updateItem(index, patch) {
    onChange(values.map((item, itemIndex) => (itemIndex === index ? patch : item)));
  }

  function moveItem(index, offset) {
    const target = index + offset;
    if (target < 0 || target >= values.length) return;
    const reordered = [...values];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    onChange(reordered);
  }

  return (
    <div className="mt-5 border-t border-line pt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-base font-bold">
          {title} <span className="text-xs font-medium text-muted">({values.length})</span>
        </h3>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onChange([...values, { id: createId(), ...newItem }])}
        >
          <Plus size={14} aria-hidden="true" />
          Add item
        </Button>
      </div>

      <div className="space-y-3">
        {values.map((item, index) => (
          <article
            key={item.id}
            className="rounded-control border border-line bg-panel-raised p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h4 className="min-w-0 truncate text-sm font-semibold">
                {item[primaryField] || `Item ${index + 1}`}
              </h4>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Move item ${index + 1} up`}
                  disabled={index === 0}
                  onClick={() => moveItem(index, -1)}
                >
                  <ArrowUp size={15} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Move item ${index + 1} down`}
                  disabled={index === values.length - 1}
                  onClick={() => moveItem(index, 1)}
                >
                  <ArrowDown size={15} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove item ${index + 1}`}
                  onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </Button>
              </div>
            </div>

            <SectionFields
              value={item}
              path={[title.toLowerCase().replaceAll(" ", "-"), item.id]}
              fields={fields}
              onChange={(name, nextValue) =>
                updateItem(index, { ...item, [name]: nextValue })
              }
            />
            {renderNested ? renderNested(item, index, (patch) => updateItem(index, patch)) : null}
          </article>
        ))}
        {!values.length ? (
          <p className="rounded-control border border-dashed border-line p-4 text-sm text-muted">
            No items yet. Add one to show it on the homepage.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function SectionCard({ id, active, title, description, children }) {
  const sectionId = id.replace(/^home-/, "");

  return (
    <div
      id={`home-content-panel-${sectionId}`}
      role="tabpanel"
      aria-labelledby={`home-content-tab-${sectionId}`}
      hidden={!active}
      tabIndex={active ? 0 : -1}
    >
      {active ? (
        <Card>
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
          </div>
          {children}
        </Card>
      ) : null}
    </div>
  );
}

export default function HomeContentEditor({ content, onChange }) {
  const [activeSection, setActiveSection] = useState("hero");
  const update = (path, nextValue) => onChange(updatePath(content, path, nextValue));
  const updateSection = (section, name, nextValue) =>
    update([section, name], nextValue);
  const updateCollection = (section, name, items) =>
    update([section, name], items);
  const updatePricingPackages = (packages) => {
    let nextContent = updatePath(content, ["pricing", "packages"], packages);
    if (
      content.pricing.recommendedPackage &&
      !packages.some((plan) => plan.id === content.pricing.recommendedPackage)
    ) {
      nextContent = updatePath(nextContent, ["pricing", "recommendedPackage"], "");
    }
    onChange(nextContent);
  };

  const navigation = [
    { id: "hero", label: "Hero" },
    { id: "publication-bar", label: "Publications" },
    { id: "services", label: "What We Do" },
    { id: "knowledge-showcase", label: "Panel Showcase" },
    { id: "pricing", label: "Pricing" },
    { id: "digital-pr", label: "Digital PR" },
    { id: "entity-authority", label: "Entity Authority" },
    { id: "our-work", label: "Our Work" },
    { id: "process", label: "Process" },
    { id: "audience", label: "Who We Work With" },
    { id: "founder", label: "Founder" },
    { id: "faq", label: "FAQ" },
    { id: "final-cta", label: "Final CTA" },
  ];

  return (
    <div className="space-y-4">
      <AccessibleTabs
        id="home-content"
        label="Homepage sections"
        tabs={navigation}
        value={activeSection}
        onChange={setActiveSection}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
      />

      <SectionCard
        id="home-hero"
        active={activeSection === "hero"}
        title="Hero"
        description="The hero heading always has two editable lines: a dark line and a gradient-highlighted line."
      >
        <SectionFields
          value={content.hero}
          path={["hero"]}
          fields={[
            field("heading", "Dark heading line", 120),
            field("highlight", "Gradient heading line", 100),
            field("description", "Description", 700, { type: "textarea", rows: 4 }),
            field("primaryCtaLabel", "Primary button label", 80),
            field("primaryCtaHref", "Primary button URL", 2048, { type: "url" }),
            field("secondaryCtaLabel", "Secondary button label", 80),
            field("secondaryCtaHref", "Secondary button URL", 2048, { type: "url" }),
          ]}
          onChange={(name, value) => updateSection("hero", name, value)}
        />
        <div className="mt-5 rounded-control border border-line bg-panel-raised p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Heading preview
          </p>
          <p className="mt-3 font-display text-2xl font-bold leading-tight">
            {content.hero.heading || "Dark heading line"}{" "}
            <span className="bg-gradient-to-r from-brand via-brand-light to-[#c084fc] bg-clip-text text-transparent">
              {content.hero.highlight || "Gradient heading line"}
            </span>
          </p>
        </div>
        <ItemCollection
          title="Hero proof points"
          items={content.hero.proof}
          primaryField="value"
          newItem={{ value: "New", label: "Proof point" }}
          fields={[
            field("value", "Value", 80),
            field("label", "Label", 120),
          ]}
          onChange={(items) => updateCollection("hero", "proof", items)}
        />
        <SectionFields
          value={content.hero.panel}
          path={["hero", "panel"]}
          fields={[
            field("name", "Knowledge panel name", 120),
            field("role", "Knowledge panel role", 120),
            field("verificationLabel", "Verification label", 120),
            field("profilesLabel", "Profiles label", 80),
          ]}
          onChange={(name, value) => update(["hero", "panel", name], value)}
        />
        <ItemCollection
          title="Knowledge panel facts"
          items={content.hero.panel.facts}
          primaryField="label"
          newItem={{ label: "Fact", value: "Value" }}
          fields={[
            field("label", "Fact label", 100),
            field("value", "Fact value", 160),
          ]}
          onChange={(items) => update(["hero", "panel", "facts"], items)}
        />
        <ItemCollection
          title="Social profiles"
          items={content.hero.panel.socialProfiles}
          primaryField="label"
          newItem={{ label: "Social network", mark: "?", url: "" }}
          fields={[
            field("label", "Accessible name", 80),
            field("mark", "Short icon text", 10),
            field("url", "Profile URL", 2048, { type: "url", optional: true }),
          ]}
          onChange={(items) =>
            update(["hero", "panel", "socialProfiles"], items)
          }
        />
      </SectionCard>

      <SectionCard
        id="home-publication-bar"
        active={activeSection === "publication-bar"}
        title="Publication strip"
        description="The short line and names displayed below the hero."
      >
        <SectionFields
          value={content.publicationBar}
          path={["publicationBar"]}
          fields={[field("description", "Intro text", 200)]}
          onChange={(name, value) => updateSection("publicationBar", name, value)}
        />
        <ItemCollection
          title="Publication names"
          items={content.publicationBar.items}
          primaryField="name"
          newItem={{ name: "New publication" }}
          fields={[field("name", "Name", 100)]}
          onChange={(items) => updateCollection("publicationBar", "items", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-services"
        active={activeSection === "services"}
        title="What We Do"
        description="Service cards use the shared Lucide icon picker and automatically wrap at three columns on desktop."
      >
        <SectionFields
          value={content.services}
          path={["services"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("services", name, value)}
        />
        <ItemCollection
          title="Service cards"
          items={content.services.items}
          primaryField="title"
          newItem={{
            tag: "New service",
            title: "Service title",
            description: "",
            bullets: [],
            icon: "Sparkles",
            featured: false,
          }}
          fields={[
            field("tag", "Card label", 80),
            field("title", "Title", 120),
            field("description", "Description", 500, { type: "textarea" }),
            field("icon", "Lucide icon", 60, { type: "icon" }),
            field("featured", "Highlight card", 1, { type: "toggle" }),
          ]}
          onChange={(items) => updateCollection("services", "items", items)}
          renderNested={(item, index, updateItem) => (
            <StringListEditor
              title="Service points"
              items={item.bullets}
              idPrefix={`service-${item.id}-point`}
              onChange={(bullets) => updateItem({ ...item, bullets })}
            />
          )}
        />
      </SectionCard>

      <SectionCard
        id="home-knowledge-showcase"
        active={activeSection === "knowledge-showcase"}
        title="Knowledge Panel Showcase"
        description="Edit the showcase image and the title and description of every benefit point."
      >
        <SectionFields
          value={content.knowledgeShowcase}
          path={["knowledgeShowcase"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
            field("imageUrl", "Showcase photo", 2048, { type: "image" }),
            field("imageAlt", "Photo alternative text", 200),
          ]}
          onChange={(name, value) => updateSection("knowledgeShowcase", name, value)}
        />
        <ItemCollection
          title="Showcase points"
          items={content.knowledgeShowcase.points}
          primaryField="title"
          newItem={{ title: "New point", description: "" }}
          fields={[
            field("title", "Title", 120),
            field("description", "Description", 500, { type: "textarea" }),
          ]}
          onChange={(items) => updateCollection("knowledgeShowcase", "points", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-pricing"
        active={activeSection === "pricing"}
        title="Google Knowledge Panel Pricing"
        description="Manage plan details and features. Choose one package to display the Recommended badge."
      >
        <SectionFields
          value={content.pricing}
          path={["pricing"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
            field("guaranteeLabel", "Guarantee badge", 120),
            field("footnote", "Pricing note", 700, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("pricing", name, value)}
        />
        <div className="mt-4">
          <label htmlFor="recommended-package" className="text-sm font-semibold text-ink">
            Recommended package
          </label>
          <select
            id="recommended-package"
            value={content.pricing.recommendedPackage}
            onChange={(event) =>
              updateSection("pricing", "recommendedPackage", event.target.value)
            }
            className="mt-2 w-full rounded-control border border-line bg-page px-4 py-3 text-sm text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
          >
            <option value="">No recommendation</option>
            {content.pricing.packages.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name || "Untitled package"}
              </option>
            ))}
          </select>
        </div>
        <ItemCollection
          title="Pricing packages"
          items={content.pricing.packages}
          primaryField="name"
          newItem={{
            name: "New package",
            description: "",
            amount: "$0",
            billingLabel: "one-time",
            buttonLabel: "Choose package",
            buttonHref: "",
            features: [],
          }}
          fields={[
            field("name", "Package name", 80),
            field("description", "Description", 500, { type: "textarea" }),
            field("amount", "Price", 40),
            field("billingLabel", "Billing label", 40),
            field("buttonLabel", "Button label", 80),
            field("buttonHref", "Button URL", 2048, { type: "url" }),
          ]}
          onChange={updatePricingPackages}
          renderNested={(item, index, updateItem) => (
            <ItemCollection
              title="Package features"
              items={item.features}
              primaryField="label"
              newItem={{ label: "New feature", included: true }}
              fields={[
                field("label", "Feature", 160),
                field("included", "Included", 1, { type: "toggle" }),
              ]}
              onChange={(features) => updateItem({ ...item, features })}
            />
          )}
        />
      </SectionCard>

      <SectionCard
        id="home-digital-pr"
        active={activeSection === "digital-pr"}
        title="Digital PR"
        description="Add publication logos, names and destination URLs. The logo is shown first; the name animates in on hover."
      >
        <SectionFields
          value={content.digitalPr}
          path={["digitalPr"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
            field("disclaimer", "Publication disclaimer", 500, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("digitalPr", name, value)}
        />
        <ItemCollection
          title="Media publications"
          items={content.digitalPr.media}
          primaryField="name"
          newItem={{ name: "New publication", logoUrl: "", url: "" }}
          fields={[
            field("name", "Publication name", 100),
            field("logoUrl", "Logo", 2048, { type: "image", optional: true }),
            field("url", "Destination URL", 2048, { type: "url" }),
          ]}
          onChange={(items) => updateCollection("digitalPr", "media", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-entity-authority"
        active={activeSection === "entity-authority"}
        title="Entity & Search Authority"
        description="Each entity card can use any icon from the shared Lucide library."
      >
        <SectionFields
          value={content.entityAuthority}
          path={["entityAuthority"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("entityAuthority", name, value)}
        />
        <ItemCollection
          title="Authority cards"
          items={content.entityAuthority.items}
          primaryField="title"
          newItem={{ title: "New card", description: "", icon: "Sparkles" }}
          fields={[
            field("title", "Title", 120),
            field("description", "Description", 500, { type: "textarea" }),
            field("icon", "Lucide icon", 60, { type: "icon" }),
          ]}
          onChange={(items) => updateCollection("entityAuthority", "items", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-our-work"
        active={activeSection === "our-work"}
        title="Our Work"
        description="Add client examples with their photo, role and live Knowledge Panel URL."
      >
        <SectionFields
          value={content.ourWork}
          path={["ourWork"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 500, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("ourWork", name, value)}
        />
        <ItemCollection
          title="Case studies"
          items={content.ourWork.items}
          primaryField="name"
          newItem={{ name: "New client", role: "", imageUrl: "", imageAlt: "", url: "" }}
          fields={[
            field("name", "Name", 120),
            field("role", "Role or description", 160),
            field("imageUrl", "Knowledge Panel photo", 2048, { type: "image" }),
            field("imageAlt", "Photo alternative text", 200),
            field("url", "Live panel URL", 2048, { type: "url" }),
          ]}
          onChange={(items) => updateCollection("ourWork", "items", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-process"
        active={activeSection === "process"}
        title="Our Process"
        description="Edit the process heading, description and each step."
      >
        <SectionFields
          value={content.process}
          path={["process"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 500, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("process", name, value)}
        />
        <ItemCollection
          title="Process steps"
          items={content.process.items}
          primaryField="title"
          newItem={{ title: "New step", description: "" }}
          fields={[
            field("title", "Step title", 120),
            field("description", "Description", 500, { type: "textarea" }),
          ]}
          onChange={(items) => updateCollection("process", "items", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-audience"
        active={activeSection === "audience"}
        title="Who We Work With"
        description="Add, remove or reorder the audience labels."
      >
        <SectionFields
          value={content.audience}
          path={["audience"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("audience", name, value)}
        />
        <ItemCollection
          title="Audience groups"
          items={content.audience.items}
          primaryField="label"
          newItem={{ label: "New audience group" }}
          fields={[field("label", "Label", 100)]}
          onChange={(items) => updateCollection("audience", "items", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-founder"
        active={activeSection === "founder"}
        title="Founder"
        description="Edit the founder section's statistic, copy and buttons."
      >
        <SectionFields
          value={content.founder}
          path={["founder"]}
          fields={[
            field("label", "Section label", 80),
            field("stat", "Statistic", 40),
            field("statLabel", "Statistic label", 120),
            field("title", "Heading", 180),
            field("description", "Description", 1000, { type: "textarea", rows: 5 }),
            field("primaryCtaLabel", "Primary button label", 80),
            field("primaryCtaHref", "Primary button URL", 2048, { type: "url" }),
            field("secondaryCtaLabel", "Secondary button label", 80),
            field("secondaryCtaHref", "Secondary button URL", 2048, { type: "url" }),
          ]}
          onChange={(name, value) => updateSection("founder", name, value)}
        />
      </SectionCard>

      <SectionCard
        id="home-faq"
        active={activeSection === "faq"}
        title="Frequently Asked Questions"
        description="Edit each question and answer, and choose the order they appear in."
      >
        <SectionFields
          value={content.faq}
          path={["faq"]}
          fields={[
            field("label", "Section label", 80),
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("faq", name, value)}
        />
        <ItemCollection
          title="Questions and answers"
          items={content.faq.items}
          primaryField="question"
          newItem={{ question: "New question", answer: "" }}
          fields={[
            field("question", "Question", 240),
            field("answer", "Answer", 1500, { type: "textarea", rows: 5 }),
          ]}
          onChange={(items) => updateCollection("faq", "items", items)}
        />
      </SectionCard>

      <SectionCard
        id="home-final-cta"
        active={activeSection === "final-cta"}
        title="Final call to action"
        description="Edit the closing headline, description and buttons."
      >
        <SectionFields
          value={content.finalCta}
          path={["finalCta"]}
          fields={[
            field("title", "Heading", 180),
            field("description", "Description", 700, { type: "textarea" }),
          ]}
          onChange={(name, value) => updateSection("finalCta", name, value)}
        />
        <ItemCollection
          title="Buttons"
          items={content.finalCta.buttons}
          primaryField="label"
          newItem={{ label: "New button", href: "", style: "secondary" }}
          fields={[
            field("label", "Button label", 100),
            field("href", "Destination URL", 2048, { type: "url" }),
            field("style", "Style", 20, {
              type: "select",
              options: [
                { value: "primary", label: "Primary" },
                { value: "secondary", label: "Secondary" },
              ],
            }),
          ]}
          onChange={(items) => updateCollection("finalCta", "buttons", items)}
        />
      </SectionCard>
    </div>
  );
}
