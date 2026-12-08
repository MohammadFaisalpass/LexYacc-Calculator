# Lex and Yacc Calculator

## Project Description
A command-line calculator developed using C, Flex (Lex), and Bison (Yacc).

## Features
- Addition (+)
- Subtraction (-)
- Multiplication (*)
- Division (/)
- Decimal numbers
- Unary minus
- Parentheses and nested expressions
- Operator precedence
- Division by zero handling
- Syntax error handling

## Technologies
- C Programming Language
- Flex 2.6.4
- Bison 3.8.2
- GCC
- GNU Make

## Project Structure
- src/calc.l - Lexical analyzer
- src/calc.y - Yacc parser and calculator logic
- tests/sample_input.txt - Sample test expressions
- Makefile - Build configuration

## Build
make

## Run
./calculator

## Clean
make clean
