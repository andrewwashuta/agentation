import { useEffect, useState } from "react";
import type { ImageAttachment } from "../../types";
import { imageBlob } from "../../utils/image-attachments";
import styles from "./styles.module.scss";

export function AttachmentRow({ image, endpoint, label, onRemove }: {
  image: ImageAttachment;
  endpoint?: string;
  label?: string;
  onRemove?: () => void;
}) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const [download, setDownload] = useState(false);
  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    imageBlob(image, endpoint).then(blob => {
      if (!active) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => { if (active) setStatus("Image unavailable"); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [image.id, endpoint]);

  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": imageBlob(image, endpoint) })]);
      setStatus("Copied");
    } catch {
      setDownload(true);
      setStatus("Clipboard unavailable");
    }
  }

  return <div className={styles.attachment}>
    {url && <img src={url} alt="" />}
    <span title={image.name}>{label || image.name}</span>
    <button type="button" disabled={!url} onClick={copy}>Copy image</button>
    {download && <a href={url} download={image.name}>Save image</a>}
    {onRemove && <button type="button" aria-label={`Remove ${image.name}`} onClick={onRemove}>×</button>}
    {status && <small role="status">{status}</small>}
  </div>;
}
