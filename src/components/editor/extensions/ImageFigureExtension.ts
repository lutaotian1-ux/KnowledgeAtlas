import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import ImageFigureNodeView from "./ImageFigureNodeView";

export interface ImageFigureAttributes {
  src: string;
  alt: string | null;
  title: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  align: "left" | "center" | "right";
  layout: "normal" | "wide" | "full" | "float-left" | "float-right";
  rounded: boolean;
  border: boolean;
  shadow: boolean;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    imageFigure: {
      setImageFigure: (attrs: Partial<ImageFigureAttributes>) => ReturnType;
      updateImageFigure: (attrs: Partial<ImageFigureAttributes>) => ReturnType;
      deleteImageFigure: () => ReturnType;
      setImageFigureAlign: (align: "left" | "center" | "right") => ReturnType;
      setImageFigureLayout: (
        layout: "normal" | "wide" | "full" | "float-left" | "float-right"
      ) => ReturnType;
      setImageFigureCaption: (caption: string) => ReturnType;
    };
  }
}

export const ImageFigureExtension = Node.create<
  Record<string, never>,
  Record<string, never>
>({
  name: "imageFigure",

  group: "block",

  draggable: true,

  selectable: true,

  isolating: true,

  atom: true,

  addAttributes() {
    return {
      src: {
        default: "",
        parseHTML: (el) => (el as HTMLElement).getAttribute("src"),
        renderHTML: (attrs) => ({ src: attrs.src }),
      },
      alt: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).getAttribute("alt"),
        renderHTML: (attrs) => ({ alt: attrs.alt }),
      },
      title: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).getAttribute("title"),
        renderHTML: (attrs) => ({ title: attrs.title }),
      },
      caption: {
        default: "",
        parseHTML: (el) => (el as HTMLElement).getAttribute("data-caption"),
        renderHTML: (attrs) => ({ "data-caption": attrs.caption }),
      },
      width: {
        default: null,
        parseHTML: (el) => {
          const w = (el as HTMLElement).getAttribute("data-width");
          return w ? parseInt(w, 10) : null;
        },
        renderHTML: (attrs) => ({ "data-width": attrs.width }),
      },
      height: {
        default: null,
        parseHTML: (el) => {
          const h = (el as HTMLElement).getAttribute("data-height");
          return h ? parseInt(h, 10) : null;
        },
        renderHTML: (attrs) => ({ "data-height": attrs.height }),
      },
      align: {
        default: "center" as const,
        parseHTML: (el) =>
          (el as HTMLElement).getAttribute("data-align") || "center",
        renderHTML: (attrs) => ({ "data-align": attrs.align }),
      },
      layout: {
        default: "normal" as const,
        parseHTML: (el) =>
          (el as HTMLElement).getAttribute("data-layout") || "normal",
        renderHTML: (attrs) => ({ "data-layout": attrs.layout }),
      },
      rounded: {
        default: true,
        parseHTML: (el) =>
          (el as HTMLElement).getAttribute("data-rounded") !== "false",
        renderHTML: (attrs) => ({
          "data-rounded": attrs.rounded ? "true" : "false",
        }),
      },
      border: {
        default: true,
        parseHTML: (el) =>
          (el as HTMLElement).getAttribute("data-border") !== "false",
        renderHTML: (attrs) => ({
          "data-border": attrs.border ? "true" : "false",
        }),
      },
      shadow: {
        default: false,
        parseHTML: (el) =>
          (el as HTMLElement).getAttribute("data-shadow") === "true",
        renderHTML: (attrs) => ({
          "data-shadow": attrs.shadow ? "true" : "false",
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure[data-type='image-figure']",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { src, alt, title, caption, width, align, layout } = HTMLAttributes as Record<
      string,
      unknown
    >;
    const imgStyle = width ? `width: ${width}px;` : "";

    return [
      "figure",
      mergeAttributes(
        { "data-type": "image-figure" },
        { "data-align": align || "center" },
        { "data-layout": layout || "normal" }
      ),
      [
        "img",
        {
          src: src || "",
          alt: alt || "",
          title: title || "",
          style: imgStyle,
        },
      ],
      ...(caption ? [["figcaption", {}, caption]] : []),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageFigureNodeView);
  },

  addCommands() {
    return {
      setImageFigure:
        (attrs) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: {
              src: "",
              alt: null,
              title: null,
              caption: "",
              width: null,
              height: null,
              align: "center",
              layout: "normal",
              rounded: true,
              border: true,
              shadow: false,
              ...attrs,
            },
          });
        },
      updateImageFigure:
        (attrs) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, attrs);
        },
      deleteImageFigure:
        () =>
        ({ commands }) => {
          return commands.deleteSelection();
        },
      setImageFigureAlign:
        (align) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, { align });
        },
      setImageFigureLayout:
        (layout) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, { layout });
        },
      setImageFigureCaption:
        (caption) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, { caption });
        },
    };
  },
});

export default ImageFigureExtension;