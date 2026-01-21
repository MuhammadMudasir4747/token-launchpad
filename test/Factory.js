const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers")
const { expect } = require("chai")
const { ethers } = require("hardhat")

// describe("Factory", function () {

//     it("should have a name", async function(){
//         //fetch contract
//         const gettingFactoryName = await ethers.getContractFactory("Factory")
//         //deploy contract
//         const factory = await gettingFactoryName.deploy()
//         //check name
//         const name = await factory.name()
//         //name is correct
//         expect(name).to.equal("Factory");
//         })
// })

describe("Factory", function () {
     const FEE = ethers.parseUnits("0.01", 18);
    async function deployFactoryFixture(){

        //Fetch the signers/ accounts
        const [deployer, creator] = await ethers.getSigners();
       

          //FETCHING THE CONTRACT from hardhat
        const contract = await ethers.getContractFactory("Factory");

        //deploy ---> deploying it on blockchain
        const deployedContract = await contract.deploy(FEE);
        //wait for deploy
        await deployedContract.waitForDeployment();

        //creating a token
        const transaction = await deployedContract.connect(creator).create("Dapp Uni", "DAPP", {value : FEE});  
        await transaction.wait();

        //getting token address
        const tokenAddress = await deployedContract.tokens(0);
        
        //fetching the token contract
        const token = await ethers.getContractAt("Token", tokenAddress);

        return { deployedContract, token, deployer, creator};
    }


    describe("Deployement", function(){

   it("should have a immutable fees", async function(){
        const {deployedContract} = await loadFixture(deployFactoryFixture);
        // const {FEE} = await deployFactoryFixture();
        expect(await deployedContract.fee()).to.equal(FEE);
        console.log("Contract Fees: ", await deployedContract.fee());
    })

    it("should have an owner", async function(){
        const {deployedContract, deployer} = await loadFixture(deployFactoryFixture);
        expect(await deployedContract.owner()).to.equal(deployer.address);
        console.log("Owner is ", await deployedContract.owner());
    })

    })

    describe("Creating", function(){

        //Setting token owner that is launchpad initially

    it("should set the token owner correctly (that is factory)", async function () {
        const { token, deployedContract } = await loadFixture(deployFactoryFixture);

        expect(await token.owner()).to.equal(
        await deployedContract.getAddress()
        );
        console.log("Token owner is: ", await token.owner());
        });

        //setting the creator of the token

   it("should set the creatoer correctly", async function(){
        const {token, creator} = await loadFixture(deployFactoryFixture);
        expect (await token.creator()).to.equal(creator.address);
        console.log("Token creator is: ", await token.owner());
        });
    });


    //Setting token supply

   it("should set the supply correctly", async function(){
        const {token, deployedContract} = await loadFixture(deployFactoryFixture);

        const totalSupply = await ethers.parseUnits("1000000", 18);
        const balance = await token.balanceOf(await deployedContract.getAddress())
        expect(balance).to.equal(totalSupply);
        
        console.log("Token total supply is: ", balance.toString());
    });

    //updating the eth balance
    it("should update the eth balance correctly", async function(){
        const {deployedContract} = await loadFixture(deployFactoryFixture);

        const balance = await ethers.provider.getBalance(await deployedContract.getAddress());
        expect(balance).to.equal(FEE);
    })


    it("should create the sale ", async function(){
        const {deployedContract, token, creator} = await loadFixture(deployFactoryFixture);
        const count = await deployedContract.totalTokens();
        expect(count).to.equal(1);
        console.log("Total count of created tokens is ", count.toString());

        //getting items froms sale
        const sale = await deployedContract.getTokenSale(0);
        expect(sale.token).to.equal(await token.getAddress());
        console.log("Sale details: ", sale);
        

    })
});