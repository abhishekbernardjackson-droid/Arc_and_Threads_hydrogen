import {ChevronDown} from 'lucide-react';
import {STORE_CONFIG} from '~/config/storeConfig';

/**
 * Product highlights (from custom.highlights) + accessible native <details>/<summary>
 * accordions. The first non-empty accordion opens by default; empty ones are hidden.
 */
export default function ProductAccordions({descriptionHtml, metafields}) {
  const {
    fabric = '',
    care = '',
    fit = '',
    highlights = [],
    sizeChart = null,
  } = metafields || {};

  const paymentItems = [
    ...(STORE_CONFIG.paymentMethods || []),
    ...(STORE_CONFIG.codEnabled ? ['Cash on Delivery (COD)'] : []),
  ];

  const sections = [];

  // 1. Details and fabric (custom.fabric + product description)
  if (fabric || descriptionHtml) {
    sections.push({
      id: 'accordion-details-fabric',
      title: 'Details & Fabric',
      content: (
        <div className="space-y-4 text-[15px] leading-relaxed text-[#EFE8DA]/85">
          {fabric && (
            <div className="rounded-[12px] border border-[#9C7A3F]/25 bg-[#14120F] px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D4B478]">
                Fabric &amp; Composition
              </p>
              <p className="mt-1 whitespace-pre-line">{fabric}</p>
            </div>
          )}
          {descriptionHtml && (
            <div
              className="space-y-3 [&_strong]:font-medium [&_strong]:text-[#EFE8DA] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5"
              dangerouslySetInnerHTML={{__html: descriptionHtml}}
            />
          )}
        </div>
      ),
    });
  }

  // 2. Size and fit (custom.fit + custom.size_chart table)
  if (fit || sizeChart) {
    sections.push({
      id: 'accordion-size-fit',
      title: 'Size & Fit',
      content: (
        <div className="space-y-4 text-[15px] leading-relaxed text-[#EFE8DA]/85">
          {fit && <p className="whitespace-pre-line">{fit}</p>}
          {sizeChart && sizeChart.headers?.length > 0 && (
            <div className="overflow-x-auto rounded-[12px] border border-[#9C7A3F]/25">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[#9C7A3F]/25 bg-[#14120F] text-xs uppercase tracking-[0.16em] text-[#D4B478]">
                    {sizeChart.headers.map((h, i) => (
                      <th key={i} scope="col" className="px-3.5 py-2.5 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizeChart.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b border-[#9C7A3F]/15 last:border-b-0"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-2.5 ${
                            cIdx === 0
                              ? 'font-medium text-[#EFE8DA]'
                              : 'text-[#EFE8DA]/80'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ),
    });
  }

  // 3. Care (custom.care)
  if (care) {
    sections.push({
      id: 'accordion-care',
      title: 'Care',
      content: (
        <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#EFE8DA]/85">
          {care}
        </p>
      ),
    });
  }

  // 4. Delivery and returns (from STORE_CONFIG)
  if (STORE_CONFIG.deliveryAccordionNotes?.length > 0) {
    sections.push({
      id: 'accordion-delivery-returns',
      title: 'Delivery & Returns',
      content: (
        <ul className="space-y-2 text-[15px] leading-relaxed text-[#EFE8DA]/85">
          {STORE_CONFIG.deliveryAccordionNotes.map((line, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4B478]"
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  // 5. Payment (UPI, cards, net banking, COD per config)
  if (paymentItems.length > 0) {
    sections.push({
      id: 'accordion-payment',
      title: 'Payment',
      content: (
        <ul className="space-y-2 text-[15px] leading-relaxed text-[#EFE8DA]/85">
          {paymentItems.map((method, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4B478]"
              />
              <span>{method}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  return (
    <div className="mt-8 space-y-6">
      {/* 10. Highlights (3–4 short bullets from custom.highlights) */}
      {highlights.length > 0 && (
        <div className="rounded-[20px] border border-[#9C7A3F]/25 bg-[#181511] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D4B478]">
            Highlights
          </p>
          <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[#EFE8DA]/90">
            {highlights.slice(0, 4).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4B478]"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 11. Native <details>/<summary> Accordions (all closed by default) */}
      {sections.length > 0 && (
        <div className="divide-y divide-[#9C7A3F]/25 border-y border-[#9C7A3F]/25">
          {sections.map((section) => (
            <details
              key={section.id}
              id={section.id}
              className="group"
            >
              <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] font-medium uppercase tracking-[0.16em] text-[#EFE8DA] transition hover:text-[#D4B478] [&::-webkit-details-marker]:hidden">
                <span>{section.title}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#D4B478] transition-transform duration-300 group-open:rotate-180"
                />
              </summary>
              <div className="pb-5 pt-1">{section.content}</div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
