import { prisma } from '@/lib/prisma';
import { Shop, ShopItem, ExchangeOffer, AuctionItem, ShopType, TRANSACTION_FEES } from '@/shared/models/Shop';
import { Item } from '@/shared/models/Item';
import { Prisma, PrismaClient } from '@prisma/client';

const convertToAppShop = (prismaShop: any): Shop => {
  return{
    ...prismaShop,
    type: prismaShop.type as ShopType,
  }
}

export const shopService = {
  // ショップの取得
  async getShop(shopId: string): Promise<Shop | null> {
    const shopFromDb = await prisma.shop.findUnique({   
      where: { id: shopId },
      include: {
        items: {
          include: { 
            item: true, 
            seller: true
          }
        },
        offers: {
          include: {
            offeredItem: true,
            requestedItem: true,
            seller: true
          }
        },
        auctions: {
          include: {
            item: true,
            seller: true,
            highestBidder: true
          }
        }
      }
    });

    if (!shopFromDb) {
      return null;
    }

    return convertToAppShop(shopFromDb);
  },


  // アクティブなショップの一覧を取得
  async getActiveShops(): Promise<Shop[]> {
    const shopsFromDb = await prisma.shop.findMany({     
      where: {  
        isActive: true,
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        items: {
          include: {
            item: true,
            seller: true
          }
        }
      }
    });

    return shopsFromDb.map(convertToAppShop);
  },

  // アイテムの購入
  async buyItem(shopId: string, itemId: string, quantity: number, buyerCharacterId: string): Promise<void> {
    const buyerCharacter = await prisma.character.findUnique({
      where: { id: buyerCharacterId },
    });

    if (!buyerCharacter) {
      throw new Error('キャラクターが見つかりません');
    }

    const shopItem = await prisma.shopItem.findUnique({
      where: { id: itemId, shopId }
    });

    if (!shopItem) throw new Error('アイテムが見つかりません');
    
    if (shopItem.quantity < quantity) throw new Error('在庫が不足しています');
    
    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    const totalPrice = shopItem.price * quantity;
    const fee = totalPrice * TRANSACTION_FEES[shop!.type as ShopType];
    const finalPrice = totalPrice + fee;

    if (buyerCharacter.coins < finalPrice) {                
      throw new Error('コインが不足しています');  
    }

    // トランザクションで購入処理を実行
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 買い手のコインを減らす
      await tx.character.update({
        where: { id: buyerCharacterId },
        data: {
          coins: {
            decrement: finalPrice
          }
        }
      });

      // 売り手がいる場合、売り手にコインを渡す
      if (shopItem.sellerId) {
        const sellerCharacter = await tx.character.findFirst({ where: { userId: shopItem.sellerId, active: true }});
        if (sellerCharacter) {
        await tx.character.update({
          where: { id: sellerCharacter.id },
          data: {
            coins: {
              increment: totalPrice
              }
            }
          });
        }
      }

      // 在庫を減らす
      await tx.shopItem.update({
        where: { id: itemId },
        data: {
          quantity: { 
            decrement: quantity
          }
        }
      });

      // 買い手のインベントリにアイテムを追加
      await tx.inventoryItem.upsert({
        where: { characterId_itemId: { characterId: buyerCharacterId, itemId: shopItem.itemId } }, // ユニークキーを指定
        update: { quantity: { increment: quantity } }, // 存在した場合の処理
        create: { characterId: buyerCharacterId, itemId: shopItem.itemId, quantity }, // 存在しなかった場合の処理
      });
    });
  },

  // アイテムの出品
  async listItem(
    shopId: string,
    itemId: string,
    price: number,
    quantity: number,
    sellerCharacterId: string
  ): Promise<ShopItem> {
    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: { characterId_itemId: { characterId: sellerCharacterId, itemId: itemId } },
    });

    if (!inventoryItem || inventoryItem.quantity < quantity) {
      throw new Error('出品するアイテムがインベントリにないか、数が不足しています');
    }

    const sellerCharacter = await prisma.character.findUnique({ where: { id: sellerCharacterId }});
    if (!sellerCharacter) {
      throw new Error('出品者が見つかりません');
    }

    // トランザクションで出品処理を実行
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {    
      // インベントリからアイテムを減らす 
      await tx.inventoryItem.update({
        where: { id: inventoryItem.id },
        data: {
          quantity: {
            decrement: quantity           
          }
        }
      });

      // ショップにアイテムを追加
      return tx.shopItem.create({
        data: {
          shopId,
          itemId,
          price,
          quantity,
          sellerId: sellerCharacter.userId,
          rarity: inventoryItem.item.rarity,  // アイテムのレアリティ
        },
        include: {
          item: true,
          seller: true
        }
      });
    });
  },

  // アイテムの交換オファーを作成
  async createExchangeOffer(
    shopId: string,
    offeredItemId: string,
    requestedItemId: string,
    offeredQuantity: number,
    requestedQuantity: number,
    sellerCharacterId: string
  ): Promise<ExchangeOffer> {
    const seller = await prisma.character.findUnique({
      where: { id: sellerCharacterId },
      include: {
        inventoryItems: {
          where: { itemId: offeredItemId }
        }
      }
    });

    if (!seller) {
      throw new Error('ユーザーが見つかりません');
    }

    const inventoryItem = seller.inventoryItems[0];
    if (!inventoryItem || inventoryItem.quantity < offeredQuantity) {
      throw new Error('アイテムが不足しています');
    }

    // トランザクションで交換オファーを作成
    return  prisma.$transaction(async (tx) => {    
      // インベントリからアイテムを減らす
      await tx.inventoryItem.update({         
        where: { id: inventoryItem.id },
        data: {
          quantity: {
            decrement: offeredQuantity
          }
        },
        include: {
          item: true
        }
      });

      // 交換オファーを作成
      return tx.exchangeOffer.create({
        data: {
          shopId,
          offeredItemId,
          requestedItemId,
          offeredQuantity,
          requestedQuantity,
          sellerId: sellerCharacter.userId,
        },
        include: {
          offeredItem: true,
          requestedItem: true,
          seller: true
        }
      });
    });
  },

  // 交換オファーを承諾
  async acceptExchangeOffer(offerId: string, buyerId: string): Promise<void> {
    const offer = await prisma.exchangeOffer.findUnique({
      where: { id: offerId },
      include: {
        seller: true
      }
    });
  
    if (!offer) {
      throw new Error('オファーが見つかりません');
    }
  
    const seller = await prisma.character.findUnique({
      where: { id: offer.sellerId },
      include: {
        inventoryItems: {
          where: { itemId: offer.requestedItemId }
        }
      }
    });

    if (!offer) {
      throw new Error('オファーが見つかりません');
    }

    const buyer = await prisma.character.findUnique({
      where: { id: buyerId },   
    });

    if (!buyer) {
      throw new Error('ユーザーが見つかりません');
    }

    const buyerInventoryItem = await prisma.inventoryItem.findUnique({
      where: { characterId_itemId: { characterId: buyerId, itemId: offer.requestedItemId } }
    });

    if (!buyerInventoryItem || buyerInventoryItem.quantity < offer.requestedQuantity) {
      throw new Error('アイテムが不足しています');
    }

    // トランザクションで交換を実行
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 買い手のインベントリからアイテムを減らす
      await tx.inventoryItem.update({
        where: { id: buyerInventoryItem.id },
        data: {
          quantity: {
            decrement: offer.requestedQuantity
          }
        }
      });

      // 売り手のインベントリにアイテムを追加
      await tx.inventoryItem.create({
        data: {
          characterId: offer.sellerId,
          itemId: offer.requestedItemId,
          quantity: offer.requestedQuantity
        }
      });

      // 買い手のインベントリにアイテムを追加
      await tx.inventoryItem.create({
        data: {
          characterId: buyerId,
          itemId: offer.offeredItemId,
          quantity: offer.offeredQuantity
        }
      });

      // オファーを削除
      await tx.exchangeOffer.delete({
        where: { id: offerId }
      });
    });
  },

  // オークションアイテムの出品
  async listAuctionItem(
    shopId: string,
    itemId: string,
    quantity: number,
    startingPrice: number,
    minimumBid: number,
    duration: number,
    sellerCharacterId: string
  ): Promise<AuctionItem> {
    const seller = await prisma.character.findUnique({
      where: { id: sellerCharacterId },
      include: {
        inventoryItems: {
          where: { itemId }
        }
      }
    });

    if (!seller) {
      throw new Error('ユーザーが見つかりません');
    }

    const inventoryItem = seller.inventoryItems[0];
    if (!inventoryItem || inventoryItem.quantity < quantity) {
      throw new Error('アイテムが不足しています');
    }

    // トランザクションでオークション出品を実行
    return await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // インベントリからアイテムを減らす
      await tx.inventoryItem.update({
        where: { id: inventoryItem.id },  
        data: {
          quantity: {
            decrement: quantity 
          }
        }
      });

      // オークションアイテムを作成
      return tx.auctionItem.create({
        data: {
          shopId,
          itemId,
          quantity,
          startingPrice,
          currentPrice: startingPrice,
          minimumBid,
          sellerId: sellerCharacterId,
          expiresAt: new Date(Date.now() + duration * 1000)
        },
        include: {
          item: true,
          seller: {
            include: {
              user: {           
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      });
    });
  },

  // オークションへの入札
  async bidOnAuction(auctionId: string, bidderId: string, bidAmount: number): Promise<void> {
    const auction = await prisma.auctionItem.findUnique({
      where: { id: auctionId },
      include: {
        highestBidder: {
          include: {
            user: {           
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    if (!auction) {
      throw new Error('オークションが見つかりません');
    }

    if (auction.expiresAt && auction.expiresAt < new Date()) {
      throw new Error('オークションは終了しています');
    }

    if (bidAmount < auction.minimumBid) {
      throw new Error('入札額が最低入札額を下回っています');
    }

    if (bidAmount <= auction.currentPrice) {
      throw new Error('入札額が現在の価格を上回っていません');
    }

    const bidder = await prisma.character.findUnique({
      where: { id: bidderId }
    });

    if (!bidder) {
      throw new Error('ユーザーが見つかりません');
    }

    if (bidder.coins < bidAmount) {
      throw new Error('コインが不足しています');
    }

    // トランザクションで入札を実行
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 前回の入札者にコインを返却
      if (auction.highestBidderId) {
        await tx.character.update({
          where: { id: auction.highestBidderId },
          data: {
            coins: {
              increment: auction.currentPrice
            }
          }
        });
      }

      // 新しい入札者のコインを減らす
      await tx.character.update({
        where: { id: bidderId },
        data: {
          coins: {
            decrement: bidAmount
          }
        }
      });

      // オークション情報を更新
      await tx.auctionItem.update({
        where: { id: auctionId },
        data: {
          currentPrice: bidAmount,
          highestBidderId: bidderId,
          minimumBid: Math.floor(bidAmount * (1 + 0.1)) // 10%増
        }
      });
    });
  },

  // オークションの終了処理
  async finalizeAuction(auctionId: string): Promise<void> {
    const auction = await prisma.auctionItem.findUnique({
      where: { id: auctionId },
      include: {
        highestBidder: true
      }
    });

    if (!auction) {
      throw new Error('オークションが見つかりません');
    }

    if (auction.expiresAt && auction.expiresAt > new Date()) {
      throw new Error('オークションはまだ終了していません');
    }

    if (!auction.highestBidderId) {
      // 入札者がいない場合、アイテムを売り手に返却
      await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.inventoryItem.create({
          data: {
            characterId: auction.sellerId,
            itemId: auction.itemId,
            quantity: auction.quantity
          }
        });

        await tx.auctionItem.delete({
          where: { id: auctionId }
        });
      });
      return;
    }

    // トランザクションでオークション終了処理を実行
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 手数料を計算
      const fee = auction.currentPrice * TRANSACTION_FEES.auction;
      const sellerAmount = auction.currentPrice - fee;

      // 売り手にコインを支払う
      await tx.character.update({
        where: { id: auction.sellerId },
        data: {
          coins: {
            increment: sellerAmount
          }
        }
      });

      // 入札者のインベントリにアイテムを追加
      await tx.inventoryItem.create({
        data: {
          characterId: auction.highestBidderId as string,
          itemId: auction.itemId, 
          quantity: auction.quantity        
        }
      });

      // 入札者のインベントリにアイテムを追加
      await tx.inventoryItem.create({   
        data: {
          characterId: auction.highestBidderId as string,    
          itemId: auction.itemId,
          quantity: auction.quantity
        }
      });

      // オークションを削除
      await tx.auctionItem.delete({
        where: { id: auctionId }
      });
    });
  }
}; 