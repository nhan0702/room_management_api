import db from '../models'
const { Op, where } = require("sequelize");
import { v4 as generateId } from 'uuid'
import generateCode from '../ultis/generateCode'
import moment from 'moment'
import defaults from 'nodemon/lib/config/defaults';
import generateDate from '../ultis/generateDate';

export const getPostsService = () => new Promise(async (resolve, reject) => {
    try {
        const response = await db.Post.findAll({
            raw: true,
            nest: true,
            include: [
                { model: db.Image, as: 'images', attributes: ['image'] },
                { model: db.Attribute, as: 'attributes', attributes: ['price', 'acreage', 'published', 'hashtag'] },
                { model: db.User, as: 'user', attributes: ['name', 'zalo', 'phone'] },
            ],
            attributes: ['id', 'title', 'star', 'address', 'description']
        })
        resolve({
            err: response ? 0 : 1,
            msg: response ? 'OK' : 'Getting posts is failed.',
            response
        })

    } catch (error) {
        reject(error)
    }
})
export const getPostsLimitService = (page, query, { priceNumber, areaNumber }) => new Promise(async (resolve, reject) => {
    try {
        const LIMIT = +process.env.LIMIT || 10; // fallback nếu biến môi trường chưa được set
        const currentPage = (!page || isNaN(+page) || +page <= 1) ? 0 : (+page - 1)

        const queries = { ...query }

        Object.keys(queries).forEach(key => {
            if (key.endsWith('[]')) {
                const normalizedKey = key.replace('[]', '');
                queries[normalizedKey] = queries[key];
                delete queries[key];
            }
        });

        if (priceNumber) queries.priceNumber = { [Op.between]: priceNumber }
        if (areaNumber) queries.areaNumber = { [Op.between]: areaNumber }

        if (Array.isArray(queries.categoryCode)) {
            queries.categoryCode = { [Op.in]: queries.categoryCode };
        }
        if (Array.isArray(queries.provinceCode)) {
            queries.provinceCode = { [Op.in]: queries.provinceCode };
        }

        const response = await db.Post.findAndCountAll({
            where: queries,
            raw: true,
            nest: true,
            offset: currentPage * LIMIT,
            ...queries,
            limit: LIMIT,
            order: [['createdAt', 'DESC']],
            include: [
                { model: db.Image, as: 'images', attributes: ['image'] },
                { model: db.Attribute, as: 'attributes', attributes: ['price', 'acreage', 'published', 'hashtag'] },
                { model: db.User, as: 'user', attributes: ['name', 'zalo', 'phone'] },
                { model: db.Overview, as: 'overviews', attributes: ['code', 'area', 'type', 'target', 'bonus', 'created', 'expired'] },
            ],
            attributes: ['id', 'title', 'star', 'address', 'description']
        })

        resolve({
            err: response ? 0 : 1,
            msg: response ? 'OK' : 'Getting posts is failed.',
            response
        })
    } catch (error) {
        console.log('🔥 getPostsLimitService error:', error)
        reject(error)
    }
})


export const getPostService = (query, { priceNumber, areaNumber }) => new Promise(async (resolve, reject) => {
    try {
        const queries = { ...query };

        // Normalize [] keys
        Object.keys(queries).forEach(key => {
            if (key.endsWith('[]')) {
                const normalizedKey = key.replace('[]', '');
                queries[normalizedKey] = queries[key];
                delete queries[key];
            }
        });

        if (priceNumber) queries.priceNumber = { [Op.between]: priceNumber };
        if (areaNumber) queries.areaNumber = { [Op.between]: areaNumber };

        if (Array.isArray(queries.categoryCode)) {
            queries.categoryCode = { [Op.in]: queries.categoryCode };
        }
        if (Array.isArray(queries.provinceCode)) {
            queries.provinceCode = { [Op.in]: queries.provinceCode };
        }

        // Extract dynamic order
        let orderQuery = [['createdAt', 'DESC']]; // default
        if (queries.order && Array.isArray(queries.order) && queries.order.length === 2) {
            const [field, direction] = queries.order;
            orderQuery = [[field, direction.toUpperCase()]]; // e.g., ['star', 'DESC']
        }

        const response = await db.Post.findAndCountAll({
            where: queries,
            raw: true,
            nest: true,
            order: orderQuery,
            include: [
                { model: db.Image, as: 'images', attributes: ['image'] },
                { model: db.Attribute, as: 'attributes', attributes: ['price', 'acreage', 'published', 'hashtag'] },
                { model: db.User, as: 'user', attributes: ['name', 'zalo', 'phone'] },
                { model: db.Overview, as: 'overviews', attributes: ['code', 'area', 'type', 'target', 'bonus', 'created', 'expired'] },
            ],
            attributes: ['id', 'title', 'address', 'description']
        });

        resolve({
            err: response ? 0 : 1,
            msg: response ? 'OK' : 'Getting posts is failed.',
            response
        });
    } catch (error) {
        console.log('🔥 getPostsLimitService error:', error);
        reject(error);
    }
});


export const getNewPostService = () => new Promise(async (resolve, reject) => {
    try {
        const response = await db.Post.findAll({
            raw: true,
            nest: true,
            offset: 0,
            order: [['createdAt', 'DESC']],
            limit: +process.env.LIMIT,
            include: [
                { model: db.Image, as: 'images', attributes: ['image'] },
                { model: db.Attribute, as: 'attributes', attributes: ['price', 'acreage', 'published', 'hashtag'] },

            ],
            attributes: ['id', 'title', 'star', 'createdAt']
        })
        resolve({
            err: response ? 0 : 1,
            msg: response ? 'OK' : 'Getting posts is failed.',
            response
        })

    } catch (error) {
        reject(error)
    }
})

export const createNewPostService = (body, userId) => new Promise(async (resolve, reject) => {
    try {
        const t = await db.sequelize.transaction();
        const labelCode = generateCode(body.label)
        const attributesId = generateId()
        const imagesId = generateId()
        const overViewId = generateId()
        const hashtag = Math.floor(Math.random() * Math.pow(10, 6))
        const currentDate = generateDate()



        const postData = {
            id: generateId(),
            title: body.title,
            labelCode: body?.label ? generateCode(body.label) : null,
            address: body.address || null,
            attributesId,
            categoryCode: body.categoryCode,
            description: JSON.stringify(body.description) || null,
            userId,
            overviewId: overViewId,
            imagesId,
            areaCode: body.areaCode || null,
            priceCode: body.priceCode || null,
            provinceCode: body?.province?.includes('Thành phố') ? generateCode(body?.province?.replace('Thành phố ', '')) : generateCode(body?.province?.replace('Tỉnh ', '')) || null,
            priceNumber: body.priceNumber || null,
            areaNumber: body.areaNumber || null,
        }


        // Tạo bài viết
        const post = await db.Post.create(postData, { transaction: t })

        // 3. Tạo attribute
        const attributeData = {
            id: attributesId,
            price: +body.priceNumber < 1 ? `${+body.priceNumber * 1000000} đồng/tháng` : `${body.priceNumber} triệu/tháng`, // Sửa từ riceNumber -> priceNumber
            acreage: `${body.areaNumber} m2`,
            published: moment(new Date).format('DD/MM/YYYY'),
            hashtag
        }
        const attribute = await db.Attribute.create(attributeData, { transaction: t })

        // 4. Tạo image
        const imageData = {
            id: imagesId,
            image: JSON.stringify(body.images)
        }
        const image = await db.Image.create(imageData, { transaction: t })

        // 5. Tạo overview
        const overviewData = {
            id: overViewId,
            code: `#${hashtag}`,
            area: body.label,
            type: 'cho thuê',
            target: body?.target,
            bonus: 'Tin Thường',
            created: currentDate.today,
            expired: currentDate.expireDay
        }
        const overview = await db.Overview.create(overviewData, { transaction: t })

        // 6. Xử lý province
        const provinceData = {
            where: {
                [Op.or]: [
                    { value: body?.province?.replace('Thành phố ', '') },
                    { value: body?.province?.replace('Tỉnh ', '') }
                ]
            },
            defaults: {
                code: body?.province?.includes('Thành phố') ? generateCode(body?.province?.replace('Thành phố ', '')) : generateCode(body?.province?.replace('Tỉnh ', '')),
                value: body?.province?.includes('Thành phố') ? body?.province?.replace('Thành phố ', '') : body?.province?.replace('Tỉnh ', ''),
            }
        }
        const [province] = await db.Province.findOrCreate({
            ...provinceData,
            transaction: t
        })

        // 7. Xử lý label
        const labelData = {
            where: {
                code: body?.label ? generateCode(body.label) : null
            },
            defaults: {
                code: body?.label ? generateCode(body.label) : null,
                value: body.label,
            }
        }
        const [label] = await db.Label.findOrCreate({
            ...labelData,
            transaction: t
        })

        await t.commit()

        resolve({
            err: 0,
            msg: 'OK',
            createdIds: {
                postId: post.id,
                attributeId: attribute.id,
                imageId: image.id,
                overviewId: overview.id
            }
        })

    } catch (error) {
        console.error('❌ Error in createNewPostService:', error)
        reject(error)
    }
})


export const getPostsLimiAdmintService = (page, id, query) => new Promise(async (resolve, reject) => {
    try {
        let offset = (!page || +page <= 1) ? 0 : (+page - 1)
        const queries = { ...query, userId: id }
        const response = await db.Post.findAndCountAll({
            where: queries,
            raw: true,
            nest: true,
            offset: offset * +process.env.LIMIT,
            limit: +process.env.LIMIT,
            order: [['createdAt', 'DESC']],
            include: [
                { model: db.Image, as: 'images', attributes: ['image'] },
                { model: db.Attribute, as: 'attributes', attributes: ['price', 'acreage', 'published', 'hashtag'] },
                { model: db.User, as: 'user', attributes: ['name', 'zalo', 'phone'] },
                { model: db.Overview, as: 'overviews', attributes: ['code', 'area', 'type', 'target', 'bonus', 'created', 'expired'] },
            ],
            // attributes: ['id', 'title', 'star', 'address', 'description']
        })

        resolve({
            err: response ? 0 : 1,
            msg: response ? 'OK' : 'Getting posts is failed.',
            response
        })
    } catch (error) {
        console.log('🔥 getPostsLimitService error:', error)
        reject(error)
    }
})

export const updatePost = (postId, overviewId, attributesId, imagesId, body) => new Promise(async (resolve, reject) => {
    try {
        const t = await db.sequelize.transaction();
        const postData = {
            title: body.title,
            labelCode: body?.label ? generateCode(body.label) : null,
            address: body.address || null,
            categoryCode: body.categoryCode,
            description: JSON.stringify(body.description) || null,
            areaCode: body.areaCode || null,
            priceCode: body.priceCode || null,
            provinceCode: body?.province?.includes('Thành phố') ? generateCode(body?.province?.replace('Thành phố ', '')) : generateCode(body?.province?.replace('Tỉnh ', '')) || null,
            priceNumber: body.priceNumber || null,
            areaNumber: body.areaNumber || null,
        };

        await db.Post.update(postData, { where: { id: postId }, transaction: t });

        const attributeData = {
            price: +body.priceNumber < 1 ? `${+body.priceNumber * 1000000} đồng/tháng` : `${body.priceNumber} triệu/tháng`,
            acreage: `${body.areaNumber} m2`,
        };
        await db.Attribute.update(attributeData, { where: { id: attributesId }, transaction: t });

        const imageData = {
            image: JSON.stringify(body.images)
        };
        await db.Image.update(imageData, { where: { id: imagesId }, transaction: t });

        const overviewData = {
            area: body.label,
            type: body?.category,
            target: body?.target,
        };
        await db.Overview.update(overviewData, { where: { id: overviewId }, transaction: t });

        // 6. Xử lý province
        const provinceData = {
            where: {
                [Op.or]: [
                    { value: body?.province?.replace('Thành phố ', '') },
                    { value: body?.province?.replace('Tỉnh ', '') }
                ]
            },
            defaults: {
                code: body?.province?.includes('Thành phố') ? generateCode(body?.province?.replace('Thành phố ', '')) : generateCode(body?.province?.replace('Tỉnh ', '')),
                value: body?.province?.includes('Thành phố') ? body?.province?.replace('Thành phố ', '') : body?.province?.replace('Tỉnh ', ''),
            }
        }
        const [province] = await db.Province.findOrCreate({
            ...provinceData,
            transaction: t
        })

        // 7. Xử lý label
        const labelData = {
            where: {
                code: body?.label ? generateCode(body.label) : null
            },
            defaults: {
                code: body?.label ? generateCode(body.label) : null,
                value: body.label,
            }
        }
        const [label] = await db.Label.findOrCreate({
            ...labelData,
            transaction: t
        })

        await t.commit()

        resolve({
            err: 0,
            msg: 'updateed',
        })
    } catch (error) {
        console.log('🔥 updatePostService error:', error)
        reject(error)
    }
})


export const deletePost = (postId) => new Promise(async (resolve, reject) => {
    try {
        const response = await db.Post.destroy({
            where: {id: postId },
            
        })

        resolve({
            err: response > 0 ? 0 : 1,
            msg: response ? 'Deleted' : 'Delete fail.',
        })
    } catch (error) {
        reject(error)
    }
})


