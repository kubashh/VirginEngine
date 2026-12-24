import { type Signal } from "../signal";
import { FileGrabber } from "./FileGrabber";

export function ImageGrabber({ srcSignal, name }: ImageGrabberProps) {
  return (
    <FileGrabber
      label="Image"
      name={name}
      accept="image/*"
      img={<img className="h-6" src={srcSignal.use()} />}
      onFile={async (file) => srcSignal.set(await imgToSrc(file))}
    />
  );
}

function imgToSrc(image: File): Promise<string> {
  return new Promise<string>((resolve) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== `string`) throw new Error(`result is image when reading file!`);
      resolve(reader.result);
    };

    reader.readAsDataURL(image);
  });
}

export type ImageGrabberProps = {
  srcSignal: Signal<string>;
  name: string;
};
