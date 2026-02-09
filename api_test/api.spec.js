
//  https://restful-booker.herokuapp.com/apidoc/index.html   -- Docs
//  https://github.com/codewithmmak/playwright-api-testing/tree/master  -- github

import { test, expect, request } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const post_data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../test-data/post_data.json'), 'utf-8'));
const payload = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../test-data/payload.json'), 'utf-8'));
const put_data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../test-data/put_data.json'), 'utf-8'));
const patch_data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../test-data/patch_data.json'), 'utf-8'));


let bookingID;
let tkn;

test.describe.serial('Booking flow', () => {

    test.beforeAll('Create a new Booking ', async ({ }) => {
        const apiContext = await request.newContext();
        const logres = await apiContext.post("https://restful-booker.herokuapp.com/auth",
            {
                data: payload
            })

        expect(logres.ok()).toBeTruthy();
        const jsn = await logres.json();
        tkn = jsn.token;
        console.log("token in console : ", tkn);
    })

    test('Create a new Booking ', async ({ }) => {
        const apiContext = await request.newContext();
        const PostApi_response = await apiContext.post("https://restful-booker.herokuapp.com/booking", {
            data: post_data
        })

        expect(PostApi_response.ok()).toBeTruthy();
        expect(PostApi_response.status()).toBe(200);

        const logresJson = await PostApi_response.json();
        bookingID = logresJson.bookingid;
        console.log("Booking ID Created : ", bookingID);

        const prop_All = logresJson.booking;
        expect(prop_All).toHaveProperty(
            'firstname',
            'alpha'
        );
    })

    test('Get the created Booking ', async ({ }) => {
        console.log("Booking ID get test case : ", bookingID);
        const apiContext = await request.newContext();
        const getApi_response = await apiContext.get(`https://restful-booker.herokuapp.com/booking/${bookingID}`)

        expect(getApi_response.ok()).toBeTruthy();
        expect(getApi_response.status()).toBe(200);

        const logresJson = await getApi_response.json();
        const fname = logresJson.firstname;
        console.log("firstname is : ", fname);
    })

    test('Update the created Booking with put', async ({ }) => {
        console.log("Booking ID get test case put : ", bookingID);
        console.log("Token ID get for the delete purpose put: ", tkn);
        const apiContext = await request.newContext();
        const putApi_response = await apiContext.put(`https://restful-booker.herokuapp.com/booking/${bookingID}`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `token=${tkn}`,
            },
            data: put_data
        })

        expect(putApi_response.ok()).toBeTruthy();
        expect(putApi_response.status()).toBe(200);

        const logresJson = await putApi_response.json();
        console.log("put data updated : ", logresJson);

        const prop_All = logresJson;
        expect(prop_All).toHaveProperty(
            'firstname',
            'Updated Vicky'
        );
    })

    test('Update the created Booking with patch', async ({ }) => {
        console.log("Booking ID get test case patch : ", bookingID);
        console.log("Token ID get for the delete purpose patch: ", tkn);
        const apiContext = await request.newContext();
        const patchApi_response = await apiContext.patch(`https://restful-booker.herokuapp.com/booking/${bookingID}`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `token=${tkn}`,
            },
            data: patch_data
        })

        expect(patchApi_response.ok()).toBeTruthy();
        expect(patchApi_response.status()).toBe(200);

        const logresJson = await patchApi_response.json();
        console.log("patch data updated : ", logresJson);

        const prop_All = logresJson;
        expect(prop_All).toHaveProperty(
            'totalprice',
            2500
        );
        expect(prop_All).toHaveProperty(
            'additionalneeds',
            'Confirm needs'
        );
    })

    test('Delete the created Booking ', async ({ }) => {
        console.log("Booking ID get test case : ", bookingID);
        console.log("Token ID get for the delete purpose : ", tkn);
        const apiContext = await request.newContext();
        const getApi_response = await apiContext.delete(`https://restful-booker.herokuapp.com/booking/${bookingID}`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `token=${tkn}`,
            },
        })

        console.log(await getApi_response.text());

        expect(getApi_response.ok()).toBeTruthy();
        expect(getApi_response.status()).toBe(201);
    })

})