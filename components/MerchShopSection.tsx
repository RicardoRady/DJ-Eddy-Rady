'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ShoppingBag, Plus, Check } from 'lucide-react';
import merchHoodie from '@/src/assets/images/merch_hoodie_editorial_1796115766815.jpg';
import albumHorizon from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';
import {
  MERCH_CATALOG,
  formatPrice,
  type MerchCategory,
  type MerchProduct,
} from '@/lib/catalog';
import { useCart } from '@/components/providers/CartProvider';

const CATEGORIES: MerchCategory[] = ['All', 'Apparel', 'Vinyl & Music', 'Accessories'];

function MerchVisualSurface({ product }: { product: MerchProduct }) {
  if (product.visualType === 'hoodie-photo') {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0A0C] border-b border-[#27272A]">
        <Image
          src={merchHoodie}
          alt={product.name}
          fill
          referrerPolicy="no-referrer"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
    );
  }

  if (product.visualType === 'vinyl-artwork') {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0A0C] border-b border-[#27272A] flex items-center justify-center p-6">
        <div className="relative flex items-center">
          {/* Vinyl Disc Peeking Out */}
          <div className="w-36 h-36 rounded-full bg-[#111114] border border-zinc-700 translate-x-10 flex items-center justify-center shadow-2xl transition-transform duration-500 group-hover:translate-x-14">
            <div className="w-24 h-24 rounded-full border border-zinc-800 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-[#050505]" />
              </div>
            </div>
          </div>
          {/* Matte Gatefold Sleeve */}
          <div className="relative -ml-28 w-40 h-40 border border-zinc-700 overflow-hidden shadow-2xl bg-[#050505]">
            <Image
              src={albumHorizon}
              alt={product.name}
              fill
              referrerPolicy="no-referrer"
              className="object-cover grayscale"
              sizes="160px"
            />
          </div>
        </div>
      </div>
    );
  }

  // Architectural Swiss Studio Product Plates incorporating DJ Eddy Rady's official ER monogram
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0B0E] border-b border-[#27272A] flex flex-col items-center justify-center p-8">
      <div className="absolute inset-4 border border-[#1E1E22] pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center gap-4">
        <Image
          src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
          alt="ER Monogram Mark"
          width={76}
          height={68}
          referrerPolicy="no-referrer"
          className="w-16 h-auto brightness-0 invert opacity-90 transition-transform duration-300 group-hover:scale-105"
        />
        <div className="text-center space-y-1">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-zinc-400 uppercase">
            {product.sku}
          </p>
          <p className="text-xs font-light text-zinc-500">{product.material}</p>
        </div>
      </div>
    </div>
  );
}

export function MerchShopSection() {
  const [selectedCategory, setSelectedCategory] = useState<MerchCategory>('All');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const { addItem, openCart, totalCount, subtotalCents } = useCart();

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return MERCH_CATALOG;
    return MERCH_CATALOG.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const getSize = (product: MerchProduct) => selectedSizes[product.id] ?? product.sizes[0];

  const handleAddToBag = (product: MerchProduct) => {
    addItem(product, getSize(product));
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <section id="merch" className="py-24 lg:py-32 bg-[#050505] border-b border-[#27272A]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        {/* Storefront Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              05. Official Storefront
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
              Monochrome capsule &amp; heavyweight vinyl.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter merchandise">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-white text-[#050505] border-white font-bold'
                        : 'bg-[#0F0F11] text-zinc-400 border-[#27272A] font-light hover:text-white hover:border-zinc-500'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Shopping Bag Trigger */}
            <button
              type="button"
              onClick={openCart}
              className="inline-flex items-center gap-2.5 bg-white text-[#050505] px-4 py-2 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({totalCount})</span>
              {totalCount > 0 && (
                <span className="tabular-nums font-normal">· {formatPrice(subtotalCents)}</span>
              )}
            </button>
          </div>
        </div>

        {/* 3-Column Uniform Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product, idx) => {
            const currentSize = getSize(product);
            const wasAdded = justAddedId === product.id;

            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                className="group bg-[#0F0F11] border border-[#27272A] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <MerchVisualSurface product={product} />

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-light text-zinc-400">
                      <span>{product.category}</span>
                      <span>{product.tag}</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-bold tracking-tight text-white">
                        {product.name}
                      </h3>
                      <span className="text-sm font-semibold text-white tabular-nums shrink-0">
                        {formatPrice(product.priceCents)}
                      </span>
                    </div>

                    <p className="text-xs font-light text-zinc-400 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>

                {/* Variant Picker & Add CTA */}
                <div className="px-6 pb-6 pt-3 border-t border-[#1D1D21] space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-light text-zinc-500">Variant</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {product.sizes.map((size) => {
                        const selected = currentSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [product.id]: size }))
                            }
                            className={`px-2.5 py-1 text-[11px] border transition-colors whitespace-nowrap ${
                              selected
                                ? 'bg-white text-[#050505] border-white font-bold'
                                : 'bg-[#050505] text-zinc-400 border-[#27272A] font-light hover:text-white'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToBag(product)}
                    className="w-full inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-4 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors"
                  >
                    {wasAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Added to Bag
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Add to Bag · {formatPrice(product.priceCents)}
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
