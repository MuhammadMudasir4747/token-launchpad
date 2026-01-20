// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.27;
import {Token} from "./Token.sol";

contract Factory {

    address[] public tokens;
    uint256 public totalTokens;

    uint256 public immutable fee;
    address public owner;

    constructor(uint256 _fee){
        fee = _fee;
        owner = msg.sender; //  the person who is sending the transaction(blockchaion wallet address)
        //who is calling this fucntion basically the person who deploys the contract.
    }

    function create(string memory _name, string memory _symbol)
    external payable
    {
        //creating a token 
       Token token = new Token(msg.sender, _name, _symbol, 1_000_000 ether);


        //save the token for later use
        tokens.push(address(token));
        totalTokens++;

        //list the token for sale
        //tell people it is live
    }

}
